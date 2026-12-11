"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChannelSlug, VideoItem } from "../lib/types";
import { compileClaudeMasterPrompt } from "../lib/prompt-compiler";

type ChannelPreset = {
  value: ChannelSlug;
  label: string;
  ttsVoice: string;
  ttsRate: number;
  ttsPitch: number;
  skill: string;
  description: string;
};

const channelPresets: ChannelPreset[] = [
  {
    value: "jeda-logika",
    label: "Jeda Logika",
    ttsVoice: "id-ID-GadisNeural",
    ttsRate: 0,
    ttsPitch: 0,
    skill: "cerita-sains-animasi",
    description: "Edukasi sains dengan gaya 2D flat-vector hangat, cerah, ramah",
  },
  {
    value: "kala-itu",
    label: "Kala Itu",
    ttsVoice: "id-ID-ArdiNeural",
    ttsRate: 2,
    ttsPitch: 2,
    skill: "cerita-sejarah-animasi",
    description: "Sejarah terinspirasi dokumenter dengan gaya cut-paper/vector palet bumi",
  },
];

interface FormState {
  topic: string;
  channelSlug: ChannelSlug;
  loading: boolean;
  error: string | null;
}

export default function HomePage() {
  const pathname = usePathname();
  const router = useRouter();

  const initialForm: FormState = {
    topic: "",
    channelSlug: "jeda-logika",
    loading: false,
    error: null,
  };

  const [state, setState] = useState<FormState>(initialForm);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setState((prev) => ({ ...prev, [name]: value }));
  };

  const handleRadioChange = (value: ChannelSlug) => {
    setState((prev) => ({ ...prev, channelSlug: value }));
  };

  const handleChannelChange = (value: ChannelSlug) => {
    setState((prev) => ({ ...prev, channelSlug: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: state.topic, channelSlug: state.channelSlug }),
      });

      if (!res.ok) {
        const err = await res.json();
        setState((prev) => ({ ...prev, error: err.message || "Generate failed", loading: false }));
        return;
      }

      const data = await res.json();
      setState((prev) => ({ ...prev, loading: false, ...data }));
    } catch (err: any) {
      setState((prev) => ({ ...prev, error: err.message || "Network error", loading: false }));
    }
  };

  // Default demo videos
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("shorts-studio-videos");
      if (saved) return JSON.parse(saved);
    }
    return [
      {
        id: "1",
        channel_slug: "jeda-logika",
        publish_date: "12 December 2026",
        status: "draft",
        topic: "Kenapa Kita Bisa Ikut Menguap?",
        hook: "Menguap bersumber dari ...",
        voiceover_script: "Naskah voice-over untuk: Kenapa Kita Bisa Ikut Menguap?...",
        storyboard: [
          { timecode: "00:00", segment: "Intro", visual: "Logo channel muncul", text_overlay: "" },
          { timecode: "00:03", segment: "Penjelasan faktual", visual: "Ilustrasi mikroba 2D flat-vector", text_overlay: "Menguap?" },
          { timecode: "00:08", segment: "Sains di balik", visual: "Diagram mekanisme imun", text_overlay: "" },
          { timecode: "00:15", segment: "Kesimpulan", visual: "Karakter menegaskan", text_overlay: "Jeda Logika" },
        ],
        subtitle_guide: "Menguap, sumber, virus, imun, perlindungan",
        accuracy_notes: "Semua claim sains terverifikasi, tanpa diagnosis medis",
        main_title: "Kenapa Kita Bisa Ikut Menguap?",
        alt_title: "Mengungkap Mitos Menguap",
        description: "Penjelasan sains menguap yang didasarkan pada fakta ilmiah terbaru",
        hashtags: "#meteorologi #sains #edukasi #shorts",
      },
      {
        id: "2",
        channel_slug: "kala-itu",
        publish_date: "12 December 2026",
        status: "draft",
        topic: "The Great Stink (London, 1858)",
        hook: "Londra 1858, bau yang menggetar...",
        voiceover_script: "Naskah voice-over untuk: The Great Stink...",
        storyboard: [
          { timecode: "00:00", segment: "Intro", visual: "Gambar London kuno nguwar", text_overlay: "" },
          { timecode: "00:04", segment: "Latar belakang", visual: "Illustrasi cut-paper transportasi air", text_overlay: "" },
          { timecode: "00:08", segment: "Permasalahan", visual: "Peta London 1858 dengan merk air kotor", text_overlay: "The Great Stink" },
          { timecode: "00:14", segment: "Solusi", visual: "Illustrasi bangunan Babington", text_overlay: "" },
          { timecode: "00:18", segment: "Kesimpulan", visual: "Karakter sejarawan menurut", text_overlay: "Kala Itu" },
        ],
        subtitle_guide: "London, 1858, bau, sungai, kesehatan",
        accuracy_notes: "Referensi sejarah tanpa visual grafis yang menyakitkan",
        main_title: "The Great Stink",
        alt_title: "Londres 1858: Bau Besar",
        description: "Cerita sejarah tentang polusi air di Londres tahun 1858",
        hashtags: "#sejarah #london #kala #documentary #shorts",
      },
    ];
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("shorts-studio-videos", JSON.stringify(videos));
    }
  }, [videos]);

  const selectedVideo = videos.find((v) => v.channel_slug === state.channelSlug && v.topic === state.topic) || videos[0];

  // Compute TTS info
  const selectedPreset = channelPresets.find((p) => p.value === state.channelSlug);
  const ttsVoice = selectedPreset?.ttsVoice || "";
  const ttsRate = selectedPreset?.ttsRate ?? 0;
  const ttsPitch = selectedPreset?.ttsPitch ?? 0;

  // Compile Claude prompt
  const claudePrompt = selectedVideo ? compileClaudeMasterPrompt(selectedVideo) : "";

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground">
          Shorts Production Studio
        </h1>

        <div className="flex gap-3">
          {channelPresets.map((preset) => (
            <button
              key={preset.value}
              className={
                state.channelSlug === preset.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground"
              }
              rounded-md
              px-4
              py-2
              text-sm
              font-medium
              onClick={() => handleChannelChange(preset.value)}
              aria-pressed={state.channelSlug === preset.value}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </header>

      {/* Channel Info Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <h2 className="text-lg font-medium mb-3">Preset Aktif</h2>
          <div className="bg-secondary/20 rounded-pill p-4">
            <p className="text-sm text-muted-foreground mb-2">
              <strong>Channel:</strong> {state.channelSlug === "jeda-logika" ? "Jeda Logika" : "Kala Itu"}
            </p>
            <p className="text-sm text-muted-foreground mb-2">
              <strong>TTS Voice:</strong> {ttsVoice}
            </p>
            <p className="text-sm text-muted-foreground mb-2">
              <strong>TTS Rate:</strong> {ttsRate}% +{ttsPitch}Hz pitch
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>Skill:</strong> {selectedPreset?.skill || ""}
            </p>
            <p className="text-xs text-muted-foreground">{selectedPreset?.description || ""}</p>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-medium mb-3">Prompt Master Claude</h2>
          <div className="bg-secondary/20 rounded-pill p-4 h-[200px] overflow-y-auto">
            <pre className="text-xs font-mono text-muted-foreground break-all">
{claudePrompt}
            </pre>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(claudePrompt)}
            className="mt-3 rounded-md px-3 py-1.5 text-xs text-primary hover:text-primary-foreground bg-primary/10"
            aria-label="Copy Prompt Master to clipboard"
          >
            Salin Prompt
          </button>
        </div>
      </div>

      {/* Form Section: Generate New Topic */}
      <section className="rounded-lg border p-6 mb-8">
        <h2 className="text-lg font-medium mb-4">Generate Video Topic</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Topik/Videonya</label>
            <input
              type="text"
              name="topic"
              value={state.topic}
              onChange={handleChange}
              placeholder="Masukkan topik video..."
              className="w-full rounded border p-2 focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {channelPresets.map((preset) => (
              <label key={preset.value} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="channel"
                  value={preset.value}
                  checked={state.channelSlug === preset.value}
                  onChange={(e) => handleRadioChange((e.target as HTMLInputElement).value as ChannelSlug)}
                  className="rounded border-primary"
                />
                {preset.label}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={state.loading}
            className="w-full rounded-md px-4 py-2"
          >
            {state.loading ? "Menggenerate..." : "Generate Video"}
          </button>
        </form>
      </section>

      {/* Video Queue */}
      <section className="rounded-lg border p-6 mb-8">
        <h2 className="text-lg font-medium mb-3">Antrean Video</h2>
        {videos.length === 0 ? (
          <p className="text-muted-foreground">Belum ada video di antrean. Generate topik pertama!</p>
        ) : (
          <div className="space-y-3">
            {videos.map((video) => (
              <div key={video.id} className="bg-secondary/20 rounded p-4">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{video.topic}</span>
                  <span className="text-xs text-muted-foreground">{video.publish_date}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {video.voiceover_script.substring(0, 100)}…
                </p>
                <div className="flex gap-2 text-xs mt-2">
                  <span className={video.status === "draft" ? "text-warning/30" : "text-primary"}>
                    {video.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Script Editor & Download */}
      <section className="rounded-lg border p-6 mb-8">
        <h2 className="text-lg font-medium mb-3">Naskah Voice-Over Editor</h2>
        {selectedVideo ? (
          <>
            <div className="bg-secondary/20 rounded p-4 mb-4 h-[200px] overflow-y-auto">
              <pre className="text-sm font-mono text-foreground break-all">
{selectedVideo.voiceover_script}
              </pre>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigator.clipboard.writeText(selectedVideo.voiceover_script)}
                className="rounded-md px-3 py-1.5 text-xs text-primary hover:text-primary-foreground bg-primary/10"
                aria-label="Copy script to clipboard"
              >
                Salin Naskah
              </button>
              <a
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(selectedVideo.voiceover_script)}`}
                download={selectedVideo.topic.replace(/\s+/g, "_") + ".txt"}
                className="rounded-md px-3 py-1.5 text-xs text-primary hover:text-primary-foreground bg-primary/10"
                aria-label="Download script as .txt"
              >
                Unduh .txt
              </a>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground">Generate a video first to see the script editor.</p>
        )}
      </section>

      {/* Storyboard */}
      <section className="rounded-lg border p-6">
        <h2 className="text-lg font-medium mb-3">Storyboard (9:16)</h2>
        {selectedVideo ? (
          <div className="grid grid-cols-3 gap-3">
            {selectedVideo.storyboard.map((item, i) => (
              <div key={i} className="rounded border p-3 bg-secondary/5 text-center">
                <div className="text-xs text-muted-foreground mb-1">{item.timecode}</div>
                <div className="font-medium">{item.segment}</div>
                <div className="text-xs text-muted-foreground line-clamp-2">{item.visual}</div>
                {item.text_overlay && (
                  <div className="mt-2 text-xs text-primary font-medium">{item.text_overlay}</div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Generate a video first to see the storyboard.</p>
        )}
      </section>
    </div>
  );
}