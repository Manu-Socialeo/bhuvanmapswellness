import { AdminAPI } from './admin-api.js';

let curriculum = {
  programmes: [],
  modules: [],
  lessons: [],
  videos: [],
  lessonVideos: [],
  storageConfigured: false
};
let selectedProgrammeId = null;
let isLoading = true;
let lastMessage = null;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function programmeModules(programmeId) {
  return curriculum.modules
    .filter((m) => m.programme_id === programmeId)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}

function moduleLessons(moduleId) {
  return curriculum.lessons
    .filter((l) => l.module_id === moduleId)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}

function videoForLesson(lessonId) {
  return curriculum.lessonVideos.find(
    (v) => v.lesson_id === lessonId && v.status !== 'deleted'
  );
}

function openModal(html) {
  document.getElementById('bmw-curriculum-modal')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'bmw-curriculum-modal';
  overlay.className =
    'fixed inset-0 z-[90] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4';
  overlay.innerHTML = `
    <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto orbyn-card p-6 space-y-4">
      ${html}
    </div>
  `;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) overlay.remove();
  });
  return overlay;
}

function closeModal() {
  document.getElementById('bmw-curriculum-modal')?.remove();
}

function toast(message, type = 'info') {
  if (typeof window.BMWShowToast === 'function') {
    window.BMWShowToast(message, type);
  }
}

export async function renderCurriculumView(container) {
  container.innerHTML = `
    <div class="flex items-center justify-center py-24">
      <div class="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin"></div>
    </div>
  `;

  if (isLoading || lastMessage === 'reload') {
    isLoading = true;
    try {
      curriculum = await AdminAPI.getCurriculum();
      if (!selectedProgrammeId && curriculum.programmes.length > 0) {
        selectedProgrammeId = curriculum.programmes[0].id;
      }
      lastMessage = null;
    } catch (err) {
      lastMessage = err.message;
    } finally {
      isLoading = false;
    }
  }

  paint(container);
}

function paint(container) {
  const programme =
    curriculum.programmes.find((p) => p.id === selectedProgrammeId) || null;
  const modules = programme ? programmeModules(programme.id) : [];

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">LMS Curriculum</h2>
        <p class="text-xs text-slate-400">Build programmes, modules and lessons, then attach private video recordings (Backblaze B2 / R2).</p>
      </div>
      <div class="flex items-center gap-2">
        <button data-action="new-programme" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>New Programme</span>
        </button>
      </div>
    </div>

    ${lastMessage ? `<div class="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">${esc(lastMessage)}</div>` : ''}

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-5">
      <div class="orbyn-card p-4 space-y-2 xl:col-span-1">
        <p class="text-[10px] font-mono-code uppercase tracking-widest text-slate-500 px-2">Programmes</p>
        ${
          curriculum.programmes.length === 0
            ? `<p class="text-xs text-slate-400 p-2">No programmes yet. Create your first programme to begin.</p>`
            : curriculum.programmes
                .map(
                  (p) => `
                    <button data-action="select-programme" data-id="${esc(p.id)}"
                      class="w-full text-left px-3 py-2.5 rounded-xl border transition ${
                        p.id === selectedProgrammeId
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                          : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:border-slate-700'
                      }">
                      <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-semibold truncate">${esc(p.title)}</span>
                        <span class="text-[9px] font-mono-code px-1.5 py-0.5 rounded ${
                          p.is_published === 1
                            ? 'bg-emerald-950/60 text-emerald-400'
                            : 'bg-slate-800 text-slate-400'
                        }">${p.is_published === 1 ? 'LIVE' : 'DRAFT'}</span>
                      </div>
                      <p class="text-[10px] text-slate-500 mt-1">${esc(p.slug || '')}</p>
                    </button>
                  `
                )
                .join('')
        }
      </div>

      <div class="xl:col-span-3 space-y-5">
        ${
          !programme
            ? `<div class="orbyn-card p-10 text-center text-sm text-slate-400">Select or create a programme to manage its curriculum.</div>`
            : `
              <div class="orbyn-card p-5">
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <span class="text-[10px] font-mono-code uppercase tracking-widest text-emerald-400">${esc(programme.discipline || 'Programme')}</span>
                    <h3 class="text-xl font-bold text-white font-serif-brand mt-1">${esc(programme.title)}</h3>
                    <p class="text-xs text-slate-400 mt-1 max-w-2xl">${esc(programme.description || 'No description yet.')}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <button data-action="edit-programme" data-id="${esc(programme.id)}" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold">Edit</button>
                    <button data-action="add-module" data-id="${esc(programme.id)}" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">Add Module</button>
                  </div>
                </div>
              </div>

              ${
                modules.length === 0
                  ? `<div class="orbyn-card p-8 text-center text-xs text-slate-400">No modules yet. Add a module to start adding lessons.</div>`
                  : modules
                      .map((mod) => {
                        const lessons = moduleLessons(mod.id);
                        return `
                          <div class="orbyn-card p-5 space-y-4">
                            <div class="flex items-center justify-between gap-3">
                              <div>
                                <div class="flex items-center gap-2">
                                  <h4 class="text-sm font-bold text-white">${esc(mod.title)}</h4>
                                  <span class="text-[9px] font-mono-code px-1.5 py-0.5 rounded ${
                                    mod.is_published === 1
                                      ? 'bg-emerald-950/60 text-emerald-400'
                                      : 'bg-slate-800 text-slate-400'
                                  }">${mod.is_published === 1 ? 'PUBLISHED' : 'DRAFT'}</span>
                                </div>
                                <p class="text-[11px] text-slate-400 mt-1">${esc(mod.description || '')}</p>
                              </div>
                              <div class="flex items-center gap-2">
                                <button data-action="edit-module" data-id="${esc(mod.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold">Edit</button>
                                <button data-action="add-lesson" data-id="${esc(mod.id)}" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold">Add Lesson</button>
                              </div>
                            </div>

                            ${
                              lessons.length === 0
                                ? `<p class="text-xs text-slate-500">No lessons in this module yet.</p>`
                                : `<div class="divide-y divide-slate-800 rounded-xl border border-slate-800 overflow-hidden">
                                    ${lessons
                                      .map((lesson) => {
                                        const video = videoForLesson(lesson.id);
                                        return `
                                          <div class="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 bg-slate-900/40">
                                            <div class="flex-1 min-w-0">
                                              <div class="flex items-center gap-2">
                                                <span class="text-xs font-semibold text-slate-100 truncate">${esc(lesson.title)}</span>
                                                ${
                                                  lesson.is_free_preview === 1
                                                    ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-teal-950/60 text-teal-300 font-mono-code">PREVIEW</span>`
                                                    : ''
                                                }
                                                ${
                                                  lesson.is_published === 1
                                                    ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-400 font-mono-code">LIVE</span>`
                                                    : `<span class="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono-code">DRAFT</span>`
                                                }
                                              </div>
                                              <p class="text-[10px] text-slate-500 mt-0.5">
                                                ${video ? `Video: ${esc(video.status)} Â· ${esc(video.original_filename || video.r2_object_key)}` : 'No video attached'}
                                              </p>
                                            </div>
                                            <div class="flex items-center gap-1.5">
                                              <button data-action="upload-video" data-id="${esc(lesson.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold">
                                                ${video ? 'Replace Video' : 'Upload Video'}
                                              </button>
                                              ${
                                                video
                                                  ? `<button data-action="remove-video" data-id="${esc(video.id)}" class="px-2 py-1.5 rounded-lg text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>`
                                                  : ''
                                              }
                                              <button data-action="edit-lesson" data-id="${esc(lesson.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold">Edit</button>
                                              <button data-action="delete-lesson" data-id="${esc(lesson.id)}" class="px-2 py-1.5 rounded-lg text-slate-500 hover:text-rose-400"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
                                            </div>
                                          </div>
                                        `;
                                      })
                                      .join('')}
                                  </div>`
                            }
                          </div>
                        `;
                      })
                      .join('')
              }
            `
        }
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons();
  bind(container);
}

function bind(container) {
  container.querySelectorAll('[data-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.action;
      const id = button.dataset.id;

      if (action === 'select-programme') {
        selectedProgrammeId = id;
        paint(container);
      } else if (action === 'new-programme') {
        programmeForm();
      } else if (action === 'edit-programme') {
        programmeForm(curriculum.programmes.find((p) => p.id === id));
      } else if (action === 'add-module') {
        moduleForm(id);
      } else if (action === 'edit-module') {
        moduleForm(null, curriculum.modules.find((m) => m.id === id));
      } else if (action === 'add-lesson') {
        lessonForm(id);
      } else if (action === 'edit-lesson') {
        lessonForm(null, curriculum.lessons.find((l) => l.id === id));
      } else if (action === 'delete-lesson') {
        if (confirm('Delete this lesson? Progress records are removed by the database cascade.')) {
          AdminAPI.deleteLesson(id).then(() => reload(container));
        }
      } else if (action === 'upload-video') {
        uploadForm(id, container);
      } else if (action === 'remove-video') {
        if (confirm('Remove this video from the lesson? The private R2 object is retained.')) {
          AdminAPI.deleteLessonVideo(id).then(() => reload(container));
        }
      }
    });
  });
}

async function reload(container) {
  isLoading = true;
  await renderCurriculumView(container);
}

function programmeForm(programme = null) {
  const overlay = openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">${programme ? 'Edit Programme' : 'New Programme'}</h3>
      <button data-close class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form class="space-y-3 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Title *</label>
        <input name="title" required maxlength="200" value="${esc(programme?.title || '')}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Slug</label>
          <input name="slug" maxlength="100" value="${esc(programme?.slug || '')}" placeholder="auto-generated" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono-code">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Discipline</label>
          <select name="discipline" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            ${['', 'Hatha Yoga', 'Pranayama', 'Meditation', 'Mysore Ashtanga', 'Yin Yoga', 'Yoga Nidra', 'All']
              .map((d) => `<option value="${d}" ${programme?.discipline === d ? 'selected' : ''}>${d || 'General'}</option>`)
              .join('')}
          </select>
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Description</label>
        <textarea name="description" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${esc(programme?.description || '')}</textarea>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Sort Order</label>
          <input name="sort_order" type="number" value="${esc(programme?.sort_order || 0)}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <label class="flex items-center gap-2 mt-5 text-slate-300">
          <input name="is_published" type="checkbox" ${programme?.is_published === 1 ? 'checked' : ''} class="accent-emerald-500">
          Published
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Save</button>
      </div>
    </form>
  `);

  overlay.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  overlay.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = {
      title: formData.get('title'),
      slug: formData.get('slug') || undefined,
      discipline: formData.get('discipline'),
      description: formData.get('description'),
      sort_order: Number(formData.get('sort_order')) || 0,
      is_published: formData.get('is_published') === 'on'
    };
    if (programme) payload.id = programme.id;

    const result = programme
      ? await AdminAPI.updateProgramme(payload)
      : await AdminAPI.createProgramme(payload);

    if (!result?.success) {
      toast(result?.error || 'Could not save programme.', 'error');
      return;
    }
    if (!programme && result.id) selectedProgrammeId = result.id;
    closeModal();
    toast('Programme saved.', 'success');
    reload(document.getElementById("app-view"));
  });
}

function moduleForm(programmeId, module = null) {
  const overlay = openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">${module ? 'Edit Module' : 'New Module'}</h3>
      <button data-close class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form class="space-y-3 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Title *</label>
        <input name="title" required maxlength="200" value="${esc(module?.title || '')}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Description</label>
        <textarea name="description" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${esc(module?.description || '')}</textarea>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Sort Order</label>
          <input name="sort_order" type="number" value="${esc(module?.sort_order || 0)}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <label class="flex items-center gap-2 mt-5 text-slate-300">
          <input name="is_published" type="checkbox" ${module?.is_published === 1 ? 'checked' : ''} class="accent-emerald-500">
          Published
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Save</button>
      </div>
    </form>
  `);

  overlay.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  overlay.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = {
      programme_id: module?.programme_id || programmeId,
      title: formData.get('title'),
      description: formData.get('description'),
      sort_order: Number(formData.get('sort_order')) || 0,
      is_published: formData.get('is_published') === 'on'
    };
    if (module) payload.id = module.id;

    const result = module
      ? await AdminAPI.updateModule(payload)
      : await AdminAPI.createModule(payload);

    if (!result?.success) {
      toast(result?.error || 'Could not save module.', 'error');
      return;
    }
    closeModal();
    toast('Module saved.', 'success');
    reload(document.getElementById("app-view"));
  });
}

function lessonForm(moduleId, lesson = null) {
  const overlay = openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">${lesson ? 'Edit Lesson' : 'New Lesson'}</h3>
      <button data-close class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form class="space-y-3 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Title *</label>
        <input name="title" required maxlength="200" value="${esc(lesson?.title || '')}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Description</label>
        <textarea name="description" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${esc(lesson?.description || '')}</textarea>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Duration (seconds)</label>
          <input name="duration_seconds" type="number" min="0" value="${esc(lesson?.duration_seconds || 0)}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Sort Order</label>
          <input name="sort_order" type="number" value="${esc(lesson?.sort_order || 0)}" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Transcript / Notes</label>
        <textarea name="transcript" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${esc(lesson?.transcript || '')}</textarea>
      </div>
      <div class="flex items-center gap-5">
        <label class="flex items-center gap-2 text-slate-300">
          <input name="is_published" type="checkbox" ${lesson?.is_published === 1 ? 'checked' : ''} class="accent-emerald-500">
          Published
        </label>
        <label class="flex items-center gap-2 text-slate-300">
          <input name="is_free_preview" type="checkbox" ${lesson?.is_free_preview === 1 ? 'checked' : ''} class="accent-emerald-500">
          Free preview
        </label>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Save</button>
      </div>
    </form>
  `);

  overlay.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  overlay.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = {
      module_id: lesson?.module_id || moduleId,
      title: formData.get('title'),
      description: formData.get('description'),
      transcript: formData.get('transcript'),
      duration_seconds: Number(formData.get('duration_seconds')) || 0,
      sort_order: Number(formData.get('sort_order')) || 0,
      is_published: formData.get('is_published') === 'on',
      is_free_preview: formData.get('is_free_preview') === 'on'
    };
    if (lesson) payload.id = lesson.id;

    const result = lesson
      ? await AdminAPI.updateLesson(payload)
      : await AdminAPI.createLesson(payload);

    if (!result?.success) {
      toast(result?.error || 'Could not save lesson.', 'error');
      return;
    }
    closeModal();
    toast('Lesson saved.', 'success');
    reload(document.getElementById("app-view"));
  });
}

function uploadForm(lessonId, container) {
  const overlay = openModal(`
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-base font-bold text-white">Attach Lesson Video</h3>
      <button data-close class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
    <form class="space-y-4 text-xs">
      <div class="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-[11px] text-emerald-200">
        Paste an Unlisted/Private <strong>YouTube URL</strong> (email-gated through the Student Portal) <em>or</em> upload a private MP4/WebM file if R2/B2 storage is configured.
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">YouTube Video URL or ID</label>
        <input name="youtube_url" type="text" placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..." class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>
      <div class="relative flex items-center py-1">
        <div class="flex-grow border-t border-slate-800"></div>
        <span class="flex-shrink mx-3 text-[10px] uppercase tracking-widest text-slate-500">or upload file</span>
        <div class="flex-grow border-t border-slate-800"></div>
      </div>
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Private Video File (R2 / B2)</label>
        <input name="file" type="file" accept="video/mp4,video/webm,video/quicktime" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500" ${curriculum.storageConfigured ? '' : 'disabled'}>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Duration (seconds)</label>
          <input name="duration_seconds" type="number" min="0" value="0" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Status</label>
          <select name="status" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="ready">Ready to stream</option>
            <option value="processing">Processing</option>
          </select>
        </div>
      </div>
      <div data-progress class="hidden">
        <div class="h-2 rounded-full bg-slate-800 overflow-hidden">
          <div data-progress-bar class="h-full bg-emerald-500 transition-all" style="width:0%"></div>
        </div>
        <p data-progress-label class="text-[10px] text-slate-400 mt-1">Uploading…</p>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-close class="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">Cancel</button>
        <button type="submit" data-submit class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Save & Attach</button>
      </div>
    </form>
  `);

  overlay.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  overlay.querySelector('form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const youtubeUrl = String(form.youtube_url.value || '').trim();
    const file = form.file.files?.[0];
    if (!youtubeUrl && !file) {
      toast('Enter a YouTube URL or choose a video file.', 'error');
      return;
    }

    const submit = overlay.querySelector('[data-submit]');
    const progressWrap = overlay.querySelector('[data-progress]');
    const progressBar = overlay.querySelector('[data-progress-bar]');
    const progressLabel = overlay.querySelector('[data-progress-label]');
    submit.disabled = true;

    try {
      if (youtubeUrl) {
        const attached = await AdminAPI.attachLessonVideo({
          lesson_id: lessonId,
          youtube_url: youtubeUrl,
          duration_seconds: Number(form.duration_seconds.value) || 0,
          status: form.status.value
        });
        if (!attached?.success) {
          throw new Error(attached?.error || 'Could not attach YouTube video to lesson.');
        }
        closeModal();
        toast('YouTube video attached to lesson.', 'success');
        reload(document.getElementById("app-view"));
        return;
      }

      if (file.size > 100 * 1024 * 1024) {
        throw new Error('Video exceeds the 100 MB upload limit.');
      }

      progressWrap.classList.remove('hidden');
      const uploaded = await AdminAPI.uploadWithProgress(file, (percent) => {
        progressBar.style.width = `${percent}%`;
        progressLabel.textContent = `Uploading… ${percent}%`;
      });

      const attached = await AdminAPI.attachLessonVideo({
        lesson_id: lessonId,
        r2_object_key: uploaded.key,
        original_filename: uploaded.original_filename,
        mime_type: uploaded.mime_type,
        file_size_bytes: uploaded.size,
        duration_seconds: Number(form.duration_seconds.value) || 0,
        status: form.status.value
      });

      if (!attached?.success) {
        throw new Error(attached?.error || 'Could not attach video to lesson.');
      }

      closeModal();
      toast('Video uploaded and attached.', 'success');
      reload(document.getElementById("app-view"));
    } catch (err) {
      toast(err.message || 'Attachment failed.', 'error');
      submit.disabled = false;
    }
  });
}

