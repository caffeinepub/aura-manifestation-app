import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActor } from "@caffeineai/core-infrastructure";
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Sparkles,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, createActor } from "../backend";
import { useAddVisionBoardItem } from "../hooks/useQueries";

interface VisionItem {
  id: string;
  title: string;
  imageUrl: string;
  position: number;
}

const VISION_KEY = "aura_vision_board";

function getVisionItems(): VisionItem[] {
  return JSON.parse(localStorage.getItem(VISION_KEY) || "[]");
}

function saveVisionItems(items: VisionItem[]) {
  localStorage.setItem(VISION_KEY, JSON.stringify(items));
}

export default function VisionBoardPage() {
  const [items, setItems] = useState<VisionItem[]>(getVisionItems);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addItem = useAddVisionBoardItem();
  const { actor } = useActor(createActor);

  const handleUpload = async (file: File) => {
    if (!title.trim()) {
      toast.error("Please enter a title for this vision");
      return;
    }
    setUploading(true);
    setUploadProgress(0);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
        setUploadProgress(pct),
      );
      const imageUrl = blob.getDirectURL();
      const newItem: VisionItem = {
        id: Date.now().toString(),
        title: title.trim(),
        imageUrl,
        position: items.length,
      };
      const updated = [...items, newItem];
      saveVisionItems(updated);
      setItems(updated);
      const savedTitle = title.trim();
      setTitle("");
      if (actor) {
        await addItem.mutateAsync({ title: savedTitle, imageKey: imageUrl });
      }
      toast.success("Vision added to your board! ✨");
    } catch {
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const moveItem = (index: number, direction: "left" | "right") => {
    const newItems = [...items];
    const targetIdx = direction === "left" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;
    [newItems[index], newItems[targetIdx]] = [
      newItems[targetIdx],
      newItems[index],
    ];
    const updated = newItems.map((item, i) => ({ ...item, position: i }));
    saveVisionItems(updated);
    setItems(updated);
  };

  const removeItem = (id: string) => {
    const updated = items
      .filter((i) => i.id !== id)
      .map((item, i) => ({ ...item, position: i }));
    saveVisionItems(updated);
    setItems(updated);
    toast.success("Vision removed");
  };

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-2xl gradient-blue flex items-center justify-center">
            <ImageIcon className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">
              Vision Board
            </h1>
            <p className="text-muted-foreground text-sm">
              See it, feel it, become it
            </p>
          </div>
        </div>
      </motion.div>

      {/* Upload Section */}
      <div className="aura-card p-6">
        <h2 className="font-bold text-foreground mb-4">Add a Vision</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            data-ocid="vision.input"
            placeholder="Title for this vision (e.g., Dream home by the ocean)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl flex-1"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            data-ocid="vision.upload_button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="btn-pill bg-foreground text-white hover:bg-foreground/90 gap-2"
          >
            <Upload className="w-4 h-4" />
            {uploading ? `Uploading ${uploadProgress}%` : "Upload Image"}
          </Button>
        </div>

        {/* Dropzone */}
        <button
          type="button"
          data-ocid="vision.dropzone"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleUpload(file);
          }}
          className="mt-4 border-2 border-dashed border-mint-200 rounded-2xl p-8 text-center cursor-pointer hover:border-mint-400 hover:bg-mint-50 transition-all w-full"
        >
          <Upload className="w-8 h-8 text-mint-400 mx-auto mb-2" />
          <p className="text-muted-foreground text-sm">
            Drop an image here or click to browse
          </p>
        </button>
      </div>

      {/* Board Grid */}
      {items.length === 0 ? (
        <div
          data-ocid="vision.empty_state"
          className="aura-card p-12 text-center"
        >
          <Sparkles className="w-12 h-12 text-mint-300 mx-auto mb-4" />
          <p className="font-semibold text-foreground mb-1">
            Your vision board is empty
          </p>
          <p className="text-muted-foreground text-sm">
            Upload images that represent your dreams and goals
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...items]
            .sort((a, b) => a.position - b.position)
            .map((item, i) => (
              <motion.div
                key={item.id}
                data-ocid={`vision.item.${i + 1}`}
                className="relative rounded-2xl overflow-hidden aspect-square shadow-card group"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * i }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex flex-col items-center justify-end p-3">
                  <p className="text-white text-xs font-semibold text-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.title}
                  </p>
                  <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {i > 0 && (
                      <button
                        type="button"
                        data-ocid="vision.drag_handle"
                        onClick={() => moveItem(i, "left")}
                        className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center hover:bg-white"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}
                    {i < items.length - 1 && (
                      <button
                        type="button"
                        data-ocid="vision.drag_handle"
                        onClick={() => moveItem(i, "right")}
                        className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center hover:bg-white"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      data-ocid="vision.delete_button"
                      onClick={() => removeItem(item.id)}
                      className="w-7 h-7 rounded-full bg-red-100/80 text-red-500 flex items-center justify-center hover:bg-red-100"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      )}
    </div>
  );
}
