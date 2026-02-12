import React, { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Upload, Image, FileText, Trash2, Loader2 } from "lucide-react";

export default function FileUploader({ fileUrls = [], jobId }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const qc = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (newUrls) => base44.entities.Job.update(jobId, { file_urls: newUrls }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job", jobId] }),
  });

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    const urls = [...fileUrls];
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      urls.push(file_url);
    }
    await updateMutation.mutateAsync(urls);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemove = (index) => {
    const newUrls = fileUrls.filter((_, i) => i !== index);
    updateMutation.mutate(newUrls);
  };

  const isImage = (url) => /\.(jpg|jpeg|png|gif|webp)/i.test(url);

  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Image className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-700">Documents & Photos</h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="text-xs"
        >
          {uploading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Upload className="w-3 h-3 mr-1" />}
          Upload
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.doc,.docx"
          onChange={handleUpload}
          className="hidden"
        />
      </div>

      {fileUrls.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {fileUrls.map((url, i) => (
            <div key={i} className="relative group rounded-lg overflow-hidden border border-slate-200">
              {isImage(url) ? (
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <img src={url} alt="" className="w-full h-24 object-cover" />
                </a>
              ) : (
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center h-24 bg-slate-50">
                  <FileText className="w-6 h-6 text-slate-400" />
                </a>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 w-6 h-6 bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                onClick={() => handleRemove(i)}
              >
                <Trash2 className="w-3 h-3 text-red-500" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 text-center py-4">No files uploaded yet</p>
      )}
    </div>
  );
}