"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from "react";
import { FabricCanvasRef } from "./types";

interface FabricCanvasProps {
  productType: string;
  color: string;
  view: "front" | "back";
  onSelectionChange: (obj: any) => void;
  onModified: () => void;
}

const COLOR_MAP: Record<string, string> = {
  white: "#FFFFFF",
  black: "#1A1A1A",
  grey: "#9CA3AF",
  navy: "#1E3A5F",
  red: "#DC2626",
  green: "#16A34A",
  beige: "#D4C5B0",
  brown: "#78350F",
};

const FabricCanvas = forwardRef<FabricCanvasRef, FabricCanvasProps>(
  ({ productType, color, view, onSelectionChange, onModified }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fabricCanvasRef = useRef<any>(null);
    const fabricRef = useRef<any>(null);

    // Initialize Fabric.js
    useEffect(() => {
      const initFabric = async () => {
        if (!canvasRef.current) return;
        
        // Prevent re-initialization if canvas already exists
        if (fabricCanvasRef.current) return;
        
        // Check if canvas element already has fabric instance (React Strict Mode)
        const canvasEl = canvasRef.current as any;
        if (canvasEl.__fabric) {
          // Dispose existing fabric instance
          canvasEl.__fabric.dispose();
          canvasEl.__fabric = null;
        }

        // Dynamic import Fabric.js
        const fabric = await import("fabric");
        fabricRef.current = fabric;

        // Create canvas - handle React Strict Mode double initialization
        let canvas;
        try {
          canvas = new fabric.Canvas(canvasRef.current, {
            width: 500,
            height: 600,
            backgroundColor: "transparent",
            selection: true,
            preserveObjectStacking: true,
          });
        } catch (e: any) {
          // If canvas already initialized, skip this effect
          if (e.message?.includes("already been initialized")) {
            return;
          }
          throw e;
        }

        // Store fabric instance on canvas element for React Strict Mode tracking
        (canvasRef.current as any).__fabric = canvas;
        fabricCanvasRef.current = canvas;

        // Add t-shirt/hoodie mockup
        addProductMockup(canvas, productType, color, view, fabric);

        // Event listeners
        canvas.on("selection:created", () => {
          const activeObject = canvas.getActiveObject();
          onSelectionChange(activeObject ? serializeObject(activeObject) : null);
        });

        canvas.on("selection:updated", () => {
          const activeObject = canvas.getActiveObject();
          onSelectionChange(activeObject ? serializeObject(activeObject) : null);
        });

        canvas.on("selection:cleared", () => {
          onSelectionChange(null);
        });

        canvas.on("object:modified", () => {
          onModified();
        });

        // Enable zoom with mouse wheel
        canvas.on("mouse:wheel", (opt: any) => {
          const delta = opt.e.deltaY;
          let zoom = canvas.getZoom();
          zoom *= 0.999 ** delta;
          if (zoom > 3) zoom = 3;
          if (zoom < 0.5) zoom = 0.5;
          const point = new fabric.Point(opt.e.offsetX, opt.e.offsetY);
          canvas.zoomToPoint(point, zoom);
          opt.e.preventDefault();
          opt.e.stopPropagation();
        });

        canvas.renderAll();
      };

      initFabric();

      return () => {
        if (fabricCanvasRef.current) {
          fabricCanvasRef.current.dispose();
          fabricCanvasRef.current = null;
        }
        // Clear fabric reference from canvas element
        if (canvasRef.current) {
          (canvasRef.current as any).__fabric = null;
        }
      };
    }, []);

    // Update mockup when product/color/view changes
    useEffect(() => {
      if (!fabricCanvasRef.current || !fabricRef.current) return;
      
      // Clear and redraw mockup
      const canvas = fabricCanvasRef.current;
      const objects = canvas.getObjects();
      
      // Remove existing mockup (first object)
      if (objects.length > 0 && objects[0].isMockup) {
        canvas.remove(objects[0]);
      }
      
      addProductMockup(canvas, productType, color, view, fabricRef.current);
      canvas.renderAll();
    }, [productType, color, view]);

    // Helper function to add product mockup
    const addProductMockup = (canvas: any, type: string, colorId: string, viewType: string, fabric: any) => {
      const color = COLOR_MAP[colorId] || "#FFFFFF";
      const isTShirt = type === "tshirt";
      
      // Create a simple shape to represent the product
      // In a real app, you would use actual product mockup images
      const rect = new fabric.Rect({
        left: 100,
        top: 50,
        width: 300,
        height: isTShirt ? 400 : 450,
        fill: color,
        rx: 20,
        ry: 20,
        stroke: "#ccc",
        strokeWidth: 2,
        selectable: false,
        evented: false,
        isMockup: true,
      });

      // Add label
      const label = new fabric.Text(viewType === "front" ? "الأمام" : "الخلف", {
        left: 250,
        top: 480,
        fontSize: 20,
        fill: "#666",
        originX: "center",
        selectable: false,
        evented: false,
        isMockup: true,
      });

      // Insert mockup at the beginning (index 0 and 1) so they appear behind other objects
      canvas.insertAt(rect, 0, false);
      canvas.insertAt(label, 1, false);
    };

    // Serialize object for state
    const serializeObject = (obj: any) => {
      return {
        type: obj.type,
        fontFamily: obj.fontFamily,
        fontSize: obj.fontSize,
        fill: obj.fill,
        fontWeight: obj.fontWeight,
        fontStyle: obj.fontStyle,
        underline: obj.underline,
        opacity: obj.opacity,
      };
    };

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      addText: (text: string, options: any) => {
        if (!fabricCanvasRef.current || !fabricRef.current) return;
        
        const fabric = fabricRef.current;
        const textObj = new fabric.Text(text, {
          left: 250,
          top: 250,
          fontFamily: options.fontFamily || "Inter",
          fontSize: options.fontSize || 40,
          fill: options.fill || "#1A1A1A",
          fontWeight: options.fontWeight || "normal",
          fontStyle: options.fontStyle || "normal",
          underline: options.underline || false,
          originX: "center",
          originY: "center",
          selectable: true,
        });

        fabricCanvasRef.current.add(textObj);
        fabricCanvasRef.current.setActiveObject(textObj);
        fabricCanvasRef.current.renderAll();
      },

      addImage: (url: string) => {
        if (!fabricCanvasRef.current || !fabricRef.current) return;

        const fabric = fabricRef.current;
        fabric.Image.fromURL(url, (img: any) => {
          img.scaleToWidth(200);
          img.set({
            left: 250,
            top: 250,
            originX: "center",
            originY: "center",
            selectable: true,
          });
          fabricCanvasRef.current.add(img);
          fabricCanvasRef.current.setActiveObject(img);
          fabricCanvasRef.current.renderAll();
        });
      },

      deleteSelected: () => {
        if (!fabricCanvasRef.current) return;
        
        const activeObject = fabricCanvasRef.current.getActiveObject();
        if (activeObject) {
          fabricCanvasRef.current.remove(activeObject);
          fabricCanvasRef.current.discardActiveObject();
          fabricCanvasRef.current.renderAll();
        }
      },

      clear: () => {
        if (!fabricCanvasRef.current) return;
        
        const canvas = fabricCanvasRef.current;
        const objects = canvas.getObjects();
        
        // Remove all objects except mockup (first 2 objects)
        for (let i = objects.length - 1; i >= 2; i--) {
          canvas.remove(objects[i]);
        }
        
        canvas.discardActiveObject();
        canvas.renderAll();
      },

      toJSON: () => {
        if (!fabricCanvasRef.current) return "{}";
        return JSON.stringify(fabricCanvasRef.current.toJSON());
      },

      loadFromJSON: (json: string) => {
        if (!fabricCanvasRef.current) return;
        fabricCanvasRef.current.loadFromJSON(json, () => {
          fabricCanvasRef.current.renderAll();
        });
      },

      updateObject: (obj: any, props: any) => {
        if (!fabricCanvasRef.current) return;
        
        const activeObject = fabricCanvasRef.current.getActiveObject();
        if (!activeObject) return;

        if (activeObject.type === "text") {
          if (props.fontFamily) activeObject.set("fontFamily", props.fontFamily);
          if (props.fontSize) activeObject.set("fontSize", props.fontSize);
          if (props.fill) activeObject.set("fill", props.fill);
          if (props.fontWeight) activeObject.set("fontWeight", props.fontWeight);
          if (props.fontStyle) activeObject.set("fontStyle", props.fontStyle);
          if (props.underline !== undefined) activeObject.set("underline", props.underline);
        } else if (activeObject.type === "image") {
          if (props.opacity !== undefined) activeObject.set("opacity", props.opacity);
        }

        fabricCanvasRef.current.renderAll();
      },

      exportImage: async () => {
        if (!fabricCanvasRef.current) return "";
        
        const canvas = fabricCanvasRef.current;
        
        // Create a temporary canvas with white background
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const ctx = tempCanvas.getContext("2d");
        
        if (ctx) {
          // Fill with white background
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
          
          // Draw fabric canvas
          ctx.drawImage(canvas.getElement(), 0, 0);
        }
        
        return tempCanvas.toDataURL("image/png");
      },
    }));

    return (
      <div className="relative shadow-2xl rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          className="block"
          style={{ touchAction: "none" }}
        />
      </div>
    );
  }
);

FabricCanvas.displayName = "FabricCanvas";

export default FabricCanvas;
