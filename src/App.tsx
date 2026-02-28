import { useMemo, useState } from 'react';

type GeneratedProject = {
  files: Record<string, string>;
};

const initialProject: GeneratedProject = {
  files: {
    'index.html': `<main class="min-h-screen bg-slate-950 text-white p-10">
  <section class="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-white/5 p-8">
    <p class="text-sm text-cyan-300">WebLoom AI Builder</p>
    <h1 class="mt-3 text-3xl font-semibold">Prompt দিয়ে UI generate করুন</h1>
    <p class="mt-4 text-slate-300">বাম পাশে prompt লিখে Generate চাপুন। ডান পাশে live preview দেখুন।</p>
  </section>
</main>`,
    'styles.css': '',
  },
};

const promptTemplate = `Generate a responsive web section using semantic HTML and Tailwind CSS classes.
Return strict JSON with this shape only:
{
  "files": {
    "index.html": "...",
    "styles.css": "..."
  }
}
No markdown.`;

function fallbackGenerate(userPrompt: string, assets: string): GeneratedProject {
  const safePrompt = userPrompt || 'Modern SaaS landing hero';
  return {
    files: {
      'index.html': `<main class="min-h-screen bg-slate-950 text-white p-10">
  <section class="mx-auto grid max-w-6xl gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-800 p-8 lg:grid-cols-2">
    <div>
      <p class="text-cyan-300 text-sm">AI UI Generator</p>
      <h1 class="mt-3 text-4xl font-bold leading-tight">${safePrompt}</h1>
      <p class="mt-4 text-slate-300">WebLoom এখন prompt থেকে UI generate, edit এবং export করতে পারে।</p>
      <div class="mt-6 flex gap-3">
        <button class="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-900">Start Building</button>
        <button class="rounded-xl border border-white/20 px-5 py-3">Live Demo</button>
      </div>
    </div>
    <div class="rounded-2xl border border-cyan-400/30 bg-black/30 p-5">
      <h2 class="font-semibold">Attached Assets</h2>
      <p class="mt-3 text-sm text-slate-300 whitespace-pre-wrap">${assets || 'No assets provided'}</p>
    </div>
  </section>
</main>`,
      'styles.css': '/* Extra custom CSS এখানে যোগ করতে পারো */',
    },
  };
}

function tryParseProject(input: string): GeneratedProject | null {
  try {
    const parsed = JSON.parse(input) as GeneratedProject;
    if (!parsed?.files || typeof parsed.files !== 'object') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function generateProject(prompt: string, assets: string): Promise<GeneratedProject> {
  const endpoint = import.meta.env.VITE_AI_ENDPOINT as string | undefined;

  if (!endpoint) {
    return fallbackGenerate(prompt, assets);
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemPrompt: promptTemplate,
      userPrompt: prompt,
      assets,
    }),
  });

  if (!response.ok) {
    throw new Error('AI generation failed');
  }

  const text = await response.text();
  const parsed = tryParseProject(text);

  if (!parsed) {
    throw new Error('Invalid AI response format');
  }

  return parsed;
}

export default function App() {
  const [prompt, setPrompt] = useState('একটা modern SaaS landing page বানাও।');
  const [assets, setAssets] = useState('https://images.unsplash.com/...\nhttps://youtube.com/...');
  const [project, setProject] = useState<GeneratedProject>(initialProject);
  const [activeFile, setActiveFile] = useState('index.html');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileNames = Object.keys(project.files);

  const previewDoc = useMemo(() => {
    const html = project.files['index.html'] || '<main>Missing index.html</main>';
    const css = project.files['styles.css'] || '';

    return `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <script src="https://cdn.tailwindcss.com"></script>
    <style>${css}</style>
  </head>
  <body>${html}</body>
</html>`;
  }, [project]);

  const onGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generated = await generateProject(prompt, assets);
      setProject(generated);
      setActiveFile(Object.keys(generated.files)[0] ?? 'index.html');
    } catch (genError) {
      setError(genError instanceof Error ? genError.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const onChangeCode = (value: string) => {
    setProject((prev) => ({
      files: {
        ...prev.files,
        [activeFile]: value,
      },
    }));
  };

  const onExport = () => {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'webloom-project.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-4 p-4 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <h1 className="text-xl font-semibold">WebLoom v0-style AI Builder MVP</h1>
          <label className="block text-sm text-slate-300">Prompt</label>
          <textarea
            className="h-28 w-full rounded-xl border border-white/15 bg-slate-950 p-3"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <label className="block text-sm text-slate-300">Assets (image/video/file/link)</label>
          <textarea
            className="h-24 w-full rounded-xl border border-white/15 bg-slate-950 p-3"
            value={assets}
            onChange={(e) => setAssets(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onGenerate}
              disabled={isLoading}
              className="rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-slate-900 disabled:opacity-50"
            >
              {isLoading ? 'Generating...' : 'Generate UI'}
            </button>
            <button onClick={onExport} className="rounded-xl border border-white/20 px-4 py-2">
              Export Project
            </button>
            <a
              href="https://vercel.com/new"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-emerald-300/50 px-4 py-2 text-emerald-300"
            >
              Deploy (Vercel)
            </a>
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <h2 className="mb-3 font-medium">Live Preview</h2>
          <iframe title="preview" srcDoc={previewDoc} className="h-[360px] w-full rounded-xl bg-white" />
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap gap-2">
            {fileNames.map((file) => (
              <button
                key={file}
                onClick={() => setActiveFile(file)}
                className={`rounded-lg px-3 py-1 text-sm ${
                  activeFile === file ? 'bg-cyan-400 text-slate-900' : 'border border-white/20'
                }`}
              >
                {file}
              </button>
            ))}
          </div>
          <textarea
            value={project.files[activeFile] ?? ''}
            onChange={(e) => onChangeCode(e.target.value)}
            className="h-72 w-full rounded-xl border border-white/15 bg-slate-950 p-3 font-mono text-sm"
          />
        </section>
      </div>
    </main>
  );
}
