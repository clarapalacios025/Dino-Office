import {mountDino} from './dinos.js';
import {mountOffice} from './office.js';
const office=mountOffice(document.getElementById('office-view'));
const $=id=>document.getElementById(id);
const dinos=Object.fromEntries([...document.querySelectorAll('[data-dino]')].map(b=>[b.dataset.dino,mountDino(b,b.dataset.dino)]));
let token='',connected=false,lastProjectOptions='',lastMarkup='',projectMode='create';
const names={backend:'Moss · Backend',frontend:'Pip · Frontend',review:'Pebble · Review'};
const labels={queued:'Waiting',running:'Working',ready:'Ready for your review',failed:'Needs attention',cancelled:'Stopped',interrupted:'Interrupted'};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(url,data){const r=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json','X-Dino-Token':token},body:JSON.stringify(data)}:{});const value=await r.json();if(!r.ok)throw Error(value.error||'Something went wrong.');return value;}
function updateProjectOptions(projects) {
  const projectOptions = JSON.stringify(projects);
  if (projectOptions === lastProjectOptions) return;

  const select = $('project');
  const current = select.value;
  const options = projects.map(({ path, name }) =>
    `<option value="${escape(path)}">${escape(name)}</option>`
  );
  select.innerHTML = '<option value="__new__">New project</option>' + options.join('');
  select.value = projects.some(project => project.path === current) ? current : '__new__';
  syncNewProject();
  lastProjectOptions = projectOptions;
}

function updateTeamStatus(activeJob) {
  office.setJob(activeJob);
  const practiceButton = $("practice-start");
  if (practiceButton) practiceButton.disabled = Boolean(activeJob);
  const startButton = $('start');
  startButton.disabled = Boolean(activeJob) || !connected;
  startButton.firstChild.textContent = activeJob ? 'Team is working ' : 'Let’s do this ';

  for (const [role, dino] of Object.entries(dinos)) {
    const stage = activeJob?.stages.find(stage => stage.role === role);
    const working = stage?.status === 'running';
    const badge = document.querySelector(`[data-role="${role}"] .badge`);
    badge.textContent = working ? 'Working' : activeJob ? 'Waiting' : 'Ready';
    dino.setWorking(working);
  }
}

function renderStage(stage) {
  const commandLog = stage.log.length ? `
    <details>
      <summary>Commands & results</summary>
      <pre>${escape(stage.log.join('\n\n'))}</pre>
    </details>` : '';

  return `
    <details>
      <summary>${names[stage.role]} <small> · ${escape(stage.status)}</small></summary>
      <pre>${escape(stage.summary || 'No handoff yet.')}</pre>
      ${commandLog}
    </details>`;
}

function isActive(job) {
  return job.status === 'queued' || job.status === 'running';
}

function renderJob(job) {
  const error = job.error ? `<p class="error">${escape(job.error)}</p>` : '';
  const reviewNote = job.status === 'ready'
    ? '<p class="path">The review report may contain issues. Read it before using the changes.</p>'
    : '';
  const changedFiles = job.files ? `
    <details>
      <summary>Changed files</summary>
      <pre>${escape(job.files)}\n${escape(job.diff || '')}</pre>
    </details>` : '';
  const stopButton = isActive(job)
    ? `<button class="stop" data-stop="${escape(job.id)}">Stop task</button>`
    : '';

  let actions = '';
  if (job.workspaceExists) {
    actions += `<div class="job-actions">`;
    if (job.status !== 'queued' && job.status !== 'running') {
      actions += `<button type="button" class="view-files" data-job="${escape(job.id)}">📄 View files</button>`;
      if (job.status === 'ready') {
        actions += `<button type="button" class="git-send" data-job="${escape(job.id)}">↗ Post to Git branch</button>`;
        if (job.git?.branch) {
          const link = job.git.pullRequest ? `<a href="${escape(job.git.pullRequest)}" target="_blank">${escape(job.git.branch)}</a>` : escape(job.git.branch);
          const status = job.git.pushed ? '✓ Pushed' : '• Draft';
          actions += `<div class="git-note">${status} · ${link}</div>`;
        }
      }
    }
    actions += `</div>`;
  }

  return `
    <article class="job">
      <span class="job-status">${labels[job.status] || escape(job.status)}</span>
      <small>${escape(job.projectName)} · ${new Date(job.created).toLocaleString()}</small>
      <h3>${escape(job.task)}</h3>
      ${error}
      ${reviewNote}
      ${job.stages.map(renderStage).join('')}
      <p class="path">Working copy: ${escape(job.workspace)}</p>
      ${changedFiles}
      ${actions}
      ${stopButton}
    </article>`;
}

function updateHistory(jobs) {
  const searchTerm = $('task-search').value.toLowerCase();
  const filtered = jobs.filter(job => {
    const task = (job.task || '').toLowerCase();
    const project = (job.projectName || '').toLowerCase();
    const status = (job.status || '').toLowerCase();
    return task.includes(searchTerm) || project.includes(searchTerm) || status.includes(searchTerm);
  });
  const markup = filtered.map(renderJob).join('');
  if (!markup && jobs.length) {
    const history = $('jobs');
    history.innerHTML = `<div class="empty"><span>🔍</span><h3>No matching tasks.</h3><p>Try a different search term.</p></div>`;
    lastMarkup = '';
    return;
  }
  if (!markup || markup === lastMarkup) return;

  const history = $('jobs');
  const openReports = Array.from(history.querySelectorAll('.job details'), report => report.open);
  history.innerHTML = markup;
  history.querySelectorAll('.job details').forEach((report, index) => {
    report.open = openReports[index] === true;
  });
  lastMarkup = markup;
}

async function refresh() {
  try {
    state = await api('/api/state');
    token = state.token;
    updateProjectOptions(state.projects);
    updateTeamStatus(state.jobs.find(isActive));
    updateHistory(state.jobs);
  } catch (error) {
    $('message').textContent = `Connection lost: ${error.message}`;
  }
}

$('task-form').addEventListener('submit',async e=>{e.preventDefault();$('message').textContent='';$('start').disabled=true;try{let project=$('project').value;if(project==='__new__'){const created=await api('/api/projects/create',{name:$('new-project-name').value});lastProjectOptions='';await refresh();$('project').value=created.path;syncNewProject();project=created.path;}await api('/api/tasks',{project,task:$('task').value});$('task').value='';await refresh();$('tasks').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}catch(error){$('message').textContent=error.message;$('start').disabled=!connected;}});
$('jobs').addEventListener('click',async e=>{
  const stop=e.target.closest('[data-stop]');
  if(stop){try{await api('/api/stop',{id:stop.dataset.stop});await refresh();}catch(error){$('message').textContent=error.message;}}
  const viewFiles=e.target.closest('[data-job].view-files');
  if(viewFiles){openViewer(viewFiles.dataset.job);}
  const gitSend=e.target.closest('[data-job].git-send');
  if(gitSend){sendToGit(gitSend.dataset.job,false);}
});
async function health(){try{const health=await api('/api/health');connected=health.connected;$('connection').textContent=health.message||(connected?'● Coding engine connected':'○ Coding engine not connected');}catch{$('connection').textContent='○ Connection unavailable';}await refresh();}


for(const button of document.querySelectorAll('[data-project-mode]'))button.addEventListener('click',()=>{
 projectMode=button.dataset.projectMode;const creating=projectMode==='create';
 $('project-manager').hidden=false;$('project-manager-title').textContent=creating?'Start a new project':'Open an existing project';
 $('project-input-label').textContent=creating?'PROJECT NAME':'FOLDER PATH';$('project-input').value='';$('project-input').placeholder=creating?'e.g. My budgeting app':'/Users/yourname/Documents/My project';
 $('project-help').textContent=creating?'Creates a blank project in Dino Team. Then describe what you want the dinos to build.':'Paste the full path to any project folder. In Finder, select the folder and press Option + Command + C to copy its path. No Git setup required.';
 $('project-save').textContent=creating?'Create project':'Open project';$('project-error').textContent='';$('project-input').focus();
});
$('project-cancel').addEventListener('click',()=>{$('project-manager').hidden=true;});
$('project-manager').addEventListener('submit',async event=>{
 event.preventDefault();$('project-error').textContent='';$('project-save').disabled=true;
 try{const value=$('project-input').value;const project=await api('/api/projects/'+projectMode,projectMode==='create'?{name:value}:{folder:value});lastProjectOptions='';await refresh();$('project').value=project.path;syncNewProject();$('project-manager').hidden=true;$('message').textContent='Project opened. Describe your task below.';$('task').focus();}
 catch(error){$('project-error').textContent=error.message;}finally{$('project-save').disabled=false;}
});

function syncNewProject(){const fresh=$('project').value==='__new__';$('new-project-fields').hidden=!fresh;$('new-project-name').required=fresh;}
$('project').addEventListener('change',syncNewProject);
await refresh();await health();setInterval(refresh,2500);setInterval(health,60000);

// This practice task uses real Python files and tests, with no AI connection.
const practiceButton = document.createElement('button');
practiceButton.id = 'practice-start';
practiceButton.className = 'primary';
practiceButton.textContent = 'Run a Python practice task';
const practiceNote = document.createElement('p');
practiceNote.textContent = 'Learning example: Moss builds a function, Pip adds a terminal interface, and Pebble runs the tests. Predefined Python code; no AI required.';
$('task-form').before(practiceButton, practiceNote);
practiceButton.addEventListener('click', async () => {
  practiceButton.disabled = true;
  try {
    await api('/api/practice', {});
    await refresh();
    document.getElementById('office').scrollIntoView({behavior: 'smooth'});
  } catch (error) {
    $('message').textContent = error.message;
    practiceButton.disabled = false;
  }
});

// ----- Viewing task files and sending to Git -----------------------------------

let viewerJob = null;

async function openViewer(jobId) {
  try {
    viewerJob = jobId;
    $('viewer-message').textContent = 'Loading files…';
    $('viewer-files').innerHTML = '';
    $('viewer-content').textContent = 'Loading…';
    const data = await api('/api/tasks/files', { id: jobId });
    $('viewer-path').textContent = data.workspace;

    const list = $('viewer-files');
    list.innerHTML = data.files.map((file, i) => {
      const tag = file.changed ? ' <span class="tag">✦ new/edited</span>' : '';
      return `<button type="button" data-index="${i}">${escape(file.path)}${tag}</button>`;
    }).join('');

    if (data.truncated) {
      const note = document.createElement('p');
      note.textContent = '(Showing first 2000 files)';
      list.append(note);
    }

    $('viewer-message').textContent = '';
    if (data.files.length) {
      list.firstElementChild.setAttribute('aria-current', 'true');
      await loadViewerFile(jobId, data.files[0].path);
    } else {
      $('viewer-content').textContent = 'No files in this task.';
    }

    list.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-index]');
      if (!btn) return;
      list.querySelectorAll('button[data-index]').forEach(b => b.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'true');
      await loadViewerFile(jobId, data.files[btn.dataset.index].path);
    }, { once: false });

    $('task-viewer').showModal();
  } catch (error) {
    $('viewer-message').textContent = error.message;
  }
}

async function loadViewerFile(jobId, path) {
  try {
    $('viewer-message').textContent = 'Loading…';
    const data = await api('/api/tasks/file', { id: jobId, path });
    $('viewer-file-name').textContent = escape(data.path);
    $('viewer-content').textContent = data.content || data.note || '';
    $('viewer-file-vscode').hidden = false;
    $('viewer-message').textContent = '';
  } catch (error) {
    $('viewer-message').textContent = error.message;
    $('viewer-content').textContent = '';
    $('viewer-file-vscode').hidden = true;
  }
}

$('viewer-close').addEventListener('click', () => $('task-viewer').close());
$('task-viewer').addEventListener('click', (e) => {
  if (e.target === $('task-viewer')) $('task-viewer').close();
});

for (const btn of document.querySelectorAll('[data-viewer-open]')) {
  btn.addEventListener('click', async () => {
    if (!viewerJob) return;
    const app = btn.dataset.viewerOpen;
    const path = $('viewer-file-name').textContent === 'Choose a file' ? null : $('viewer-file-name').textContent;
    try {
      btn.disabled = true;
      await api('/api/tasks/open', { id: viewerJob, app, path });
    } catch (error) {
      $('viewer-message').textContent = error.message;
    } finally {
      btn.disabled = false;
    }
  });
}

$('viewer-file-vscode').addEventListener('click', async () => {
  if (!viewerJob) return;
  const path = $('viewer-file-name').textContent;
  try {
    $('viewer-file-vscode').disabled = true;
    await api('/api/tasks/open', { id: viewerJob, app: 'vscode', path });
  } catch (error) {
    $('viewer-message').textContent = error.message;
  } finally {
    $('viewer-file-vscode').disabled = false;
  }
});

async function sendToGit(jobId, push = false) {
  try {
    const btn = document.querySelector(`[data-job="${jobId}"].git-send`);
    if (btn) btn.disabled = true;

    const job = document.querySelector(`[data-job="${jobId}"].view-files`)?.closest('.job');
    const msg = job?.querySelector('.action-message') || (() => {
      const p = document.createElement('p');
      p.className = 'action-message';
      job?.append(p);
      return p;
    })();

    msg.textContent = `${push ? 'Pushing' : 'Creating'} branch…`;

    const result = await api('/api/tasks/git', { id: jobId, push });

    if (!push && !result.pushed) {
      msg.innerHTML = `<button type="button" class="git-push" data-job-push="${jobId}">↗ Push to origin</button> Created branch ${escape(result.branch)} · <a href="${escape(result.pullRequest || '#')}" target="_blank">start a pull request</a>`;
    } else {
      msg.textContent = `✓ Pushed ${escape(result.branch)}`;
    }

    await refresh();
  } catch (error) {
    const msg = document.querySelector(`[data-job="${jobId}"].view-files`)?.closest('.job')?.querySelector('.action-message') || document.createElement('p');
    msg.textContent = error.message;
    msg.className = 'action-message error';
  }
}

document.addEventListener('click', (e) => {
  const pushBtn = e.target.closest('[data-job-push]');
  if (pushBtn) sendToGit(pushBtn.dataset.jobPush, true);
});

// Search functionality
$('task-search').addEventListener('input', () => {
  updateHistory(state?.jobs || []);
});

// Export tasks as ZIP
$('export-tasks').addEventListener('click', async () => {
  try {
    $('export-tasks').disabled = true;
    const response = await fetch('/api/tasks/export');
    if (!response.ok) throw new Error('Export failed');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dino-tasks-${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    $('message').textContent = 'Export failed: ' + error.message;
  } finally {
    $('export-tasks').disabled = false;
  }
});

let state = null;
