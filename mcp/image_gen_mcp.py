#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Game Asset Image Generator MCP Server
使用 Pollinations.ai（免费）生成 2D 游戏素材并自动下载到本地
"""

import asyncio
import aiohttp
import os
import hashlib
from pathlib import Path
from urllib.parse import quote
from mcp.server.lowlevel import Server, NotificationOptions
from mcp.server.models import InitializationOptions
import mcp.server.stdio
from mcp.types import TextContent, Tool

# ============ 配置 ============
ASSETS_DIR = Path(__file__).parent / ".." / "assets" / "images"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

app = Server("game-asset-gen")

async def download_image(url: str, filename: str) -> str:
    """下载图片到本地 assets 目录，返回绝对路径"""
    filepath = ASSETS_DIR / filename
    
    if filepath.exists():
        return str(filepath.resolve())
    
    async with aiohttp.ClientSession() as session:
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=60)) as resp:
            if resp.status == 200:
                data = await resp.read()
                filepath.write_bytes(data)
                return str(filepath.resolve())
            else:
                raise Exception(f"下载失败，状态码: {resp.status}")

@app.list_tools()
async def list_tools():
    return [
        Tool(
            name="generate_sprite",
            description="生成单个 2D 游戏精灵图并保存到本地 assets 目录",
            inputSchema={
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "资源名称，用于文件名"},
                    "description": {"type": "string", "description": "图片描述"},
                    "width": {"type": "integer", "default": 256},
                    "height": {"type": "integer", "default": 256},
                    "style": {"type": "string", "default": "pixel art", "enum": ["pixel art", "cartoon", "hand-drawn", "flat design"]},
                    "seed": {"type": "integer", "description": "随机种子"}
                },
                "required": ["name", "description"]
            }
        ),
        Tool(
            name="generate_batch",
            description="批量生成多个游戏素材，保持风格一致",
            inputSchema={
                "type": "object",
                "properties": {
                    "assets": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "name": {"type": "string"},
                                "description": {"type": "string"}
                            },
                            "required": ["name", "description"]
                        }
                    },
                    "style": {"type": "string", "default": "pixel art"},
                    "size": {"type": "integer", "default": 256}
                },
                "required": ["assets"]
            }
        ),
        Tool(
            name="list_assets",
            description="查看本地已生成的所有素材",
            inputSchema={"type": "object", "properties": {}}
        )
    ]

@app.call_tool()
async def call_tool(name: str, arguments: dict):
    
    if name == "generate_sprite":
        asset_name = arguments["name"]
        desc = arguments["description"]
        width = arguments.get("width", 256)
        height = arguments.get("height", 256)
        style = arguments.get("style", "pixel art")
        
        if "seed" in arguments:
            seed = arguments["seed"]
        else:
            seed_str = hashlib.md5(asset_name.encode()).hexdigest()[:8]
            seed = int(seed_str, 16) % 100000
        
        full_prompt = f"2D {style} game asset, {desc}, white background, clean edges, centered, isolated object, high quality"
        encoded_prompt = quote(full_prompt)
        
        url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width={width}&height={height}&seed={seed}&nologo=true&model=flux"
        
        filename = f"{asset_name}_{width}x{height}.png"
        local_path = await download_image(url, filename)
        
        return [TextContent(
            type="text",
            text=f"""✅ 素材生成成功！

📁 文件信息：
- 名称：{asset_name}
- 路径：{local_path}
- 尺寸：{width}x{height}
- 风格：{style}
- 种子：{seed}

🎨 Prompt：{full_prompt}

🔗 URL：{url}"""
        )]
    
    elif name == "generate_batch":
        assets = arguments["assets"]
        style = arguments.get("style", "pixel art")
        size = arguments.get("size", 256)
        
        results = []
        for i, asset in enumerate(assets):
            result = await call_tool("generate_sprite", {
                "name": asset["name"],
                "description": asset["description"],
                "width": size,
                "height": size,
                "style": style,
                "seed": 1000 + i
            })
            results.append(result[0].text)
        
        return [TextContent(
            type="text",
            text=f"📦 批量生成完成！共 {len(assets)} 个素材：\n\n" + "\n---\n".join(results)
        )]
    
    elif name == "list_assets":
        files = sorted(ASSETS_DIR.glob("*.png"))
        if not files:
            return [TextContent(type="text", text="📂 暂无素材")]
        
        file_list = "\n".join([f"- {f.name} ({f.stat().st_size // 1024}KB)" for f in files])
        return [TextContent(
            type="text",
            text=f"📁 本地素材（共 {len(files)} 个）：\n{file_list}\n\n📂 目录：{ASSETS_DIR.resolve()}"
        )]

async def main():
    async with mcp.server.stdio.stdio_server() as (read_stream, write_stream):
        await app.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="game-asset-gen",
                server_version="1.0.0",
                capabilities=app.get_capabilities(
                    notification_options=NotificationOptions(),
                    experimental_capabilities={},
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())