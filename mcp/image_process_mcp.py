#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Image Processing MCP Server
图片处理：抠图、压缩、格式转换、查看信息
"""

import asyncio
import os
from pathlib import Path
from PIL import Image
from mcp.server.lowlevel import Server, NotificationOptions
from mcp.server.models import InitializationOptions
import mcp.server.stdio
from mcp.types import TextContent, Tool

app = Server("image-process")

# 可选：rembg 抠图
try:
    from rembg import remove
    REMBG_AVAILABLE = True
except ImportError:
    REMBG_AVAILABLE = False

async def remove_background(image_path: str) -> str:
    """抠图，返回新路径"""
    if not REMBG_AVAILABLE:
        raise Exception("rembg 未安装，运行：pip install rembg")
    
    input_path = Path(image_path)
    if not input_path.exists():
        raise FileNotFoundError(f"找不到图片：{image_path}")
    
    output_path = input_path.parent / f"{input_path.stem}_nobg.png"
    
    # 用 PIL + rembg
    img = Image.open(input_path)
    output = remove(img)
    output.save(str(output_path))
    
    return str(output_path)

async def get_image_info(image_path: str) -> dict:
    """获取图片信息"""
    img = Image.open(image_path)
    return {
        "path": image_path,
        "format": img.format,
        "size": img.size,
        "mode": img.mode,
        "file_size_kb": Path(image_path).stat().st_size // 1024
    }

@app.list_tools()
async def list_tools():
    tools = [
        Tool(
            name="remove_background",
            description="Remove background from image (requires rembg installed)",
            inputSchema={
                "type": "object",
                "properties": {
                    "image_path": {"type": "string", "description": "Absolute path to image"}
                },
                "required": ["image_path"]
            }
        ),
        Tool(
            name="get_image_info",
            description="Get image metadata (size, format, dimensions)",
            inputSchema={
                "type": "object",
                "properties": {
                    "image_path": {"type": "string"}
                },
                "required": ["image_path"]
            }
        ),
        Tool(
            name="resize_image",
            description="Resize image to specific dimensions",
            inputSchema={
                "type": "object",
                "properties": {
                    "image_path": {"type": "string"},
                    "width": {"type": "integer"},
                    "height": {"type": "integer"},
                    "output_name": {"type": "string", "description": "Optional output filename"}
                },
                "required": ["image_path", "width", "height"]
            }
        ),
        Tool(
            name="convert_format",
            description="Convert image to another format (png, jpg, webp)",
            inputSchema={
                "type": "object",
                "properties": {
                    "image_path": {"type": "string"},
                    "format": {"type": "string", "enum": ["PNG", "JPEG", "WEBP"]},
                    "quality": {"type": "integer", "default": 95}
                },
                "required": ["image_path", "format"]
            }
        )
    ]
    return tools

@app.call_tool()
async def call_tool(name: str, arguments: dict):
    
    if name == "remove_background":
        path = arguments["image_path"]
        output = await remove_background(path)
        return [TextContent(
            type="text",
            text=f"✅ 抠图完成：{output}"
        )]
    
    elif name == "get_image_info":
        path = arguments["image_path"]
        info = await get_image_info(path)
        return [TextContent(
            type="text",
            text=f"""📊 图片信息：
路径：{info['path']}
格式：{info['format']}
尺寸：{info['size'][0]}x{info['size'][1]}
模式：{info['mode']}
文件大小：{info['file_size_kb']}KB"""
        )]
    
    elif name == "resize_image":
        path = arguments["image_path"]
        width = arguments["width"]
        height = arguments["height"]
        output_name = arguments.get("output_name")
        
        img = Image.open(path)
        resized = img.resize((width, height), Image.Resampling.LANCZOS)
        
        if output_name:
            output_path = Path(path).parent / output_name
        else:
            output_path = Path(path).parent / f"{Path(path).stem}_{width}x{height}.png"
        
        resized.save(str(output_path))
        return [TextContent(text=f"✅ 调整尺寸完成：{output_path}")]
    
    elif name == "convert_format":
        path = arguments["image_path"]
        fmt = arguments["format"]
        quality = arguments.get("quality", 95)
        
        img = Image.open(path)
        output_path = Path(path).with_suffix(f".{fmt.lower()}")
        img.save(str(output_path), fmt, quality=quality)
        return [TextContent(text=f"✅ 格式转换完成：{output_path}")]

async def main():
    async with mcp.server.stdio.stdio_server() as (read_stream, write_stream):
        await app.run(
            read_stream,
            write_stream,
            InitializationOptions(
                server_name="image-process",
                server_version="1.0.0",
                capabilities=app.get_capabilities(
                    notification_options=NotificationOptions(),
                    experimental_capabilities={},
                ),
            ),
        )

if __name__ == "__main__":
    asyncio.run(main())