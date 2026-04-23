export interface FabricCanvasRef {
  addText: (text: string, options: {
    fontFamily?: string;
    fontSize?: number;
    fill?: string;
    fontWeight?: string;
    fontStyle?: string;
    underline?: boolean;
  }) => void;
  addImage: (url: string) => void;
  deleteSelected: () => void;
  clear: () => void;
  toJSON: () => string;
  loadFromJSON: (json: string) => void;
  updateObject: (obj: any, props: any) => void;
  exportImage: () => Promise<string>;
}
