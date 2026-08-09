import { useState, useEffect, useRef } from 'react';

type Task = { id: number; title: string; status: string; type: string; userStoryId: number; assignedTo?: string; assignedBy?: string; };
type UserStory = { id: number; title: string; description: string; status: string; projectId: number; tasks: Task[] };
type Project = { id: number; name: string; description: string; dueDate?: string; stories: UserStory[] };

const API_URL = 'http://localhost:3001/api';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // Modal State
  const [modal, setModal] = useState<{ isOpen: boolean; mode: 'create' | 'edit'; type: 'project' | 'story' | 'task'; parentId?: number; editId?: number }>({ isOpen: false, mode: 'create', type: 'project' });
  const [form, setForm] = useState({ title: '', desc: '', date: '', assignedTo: '', assignedBy: '', taskType: 'Feature' });
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  // Reports State
  const [reports, setReports] = useState<string[]>([]);
  const reportCountRef = useRef(0);
  const [toast, setToast] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API_URL}/projects`);
      const data = await res.json();
      setProjects(data);
      
      setSelectedProject(prevSelected => {
        if (!prevSelected) return null;
        const updated = data.find((p: Project) => p.id === prevSelected.id);
        return updated || null;
      });
    } catch (e) {
      console.error('Failed to fetch projects', e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_URL}/reports`);
      const data = await res.json();
      setReports(data);
      
      if (reportCountRef.current > 0 && data.length > reportCountRef.current) {
        setToast('A new automated status report has been generated in the background!');
        setTimeout(() => setToast(''), 5000);
      }
      reportCountRef.current = data.length;
    } catch (e) {
      console.error('Failed to fetch reports', e);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchReports();
    const interval = setInterval(fetchReports, 30000);
    
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener('click', closeMenu);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('click', closeMenu);
    };
  }, []);

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const openModal = (type: 'project' | 'story' | 'task', parentId?: number) => {
    setForm({ title: '', desc: '', date: '', assignedTo: '', assignedBy: '', taskType: 'Feature' });
    setModal({ isOpen: true, mode: 'create', type, parentId });
  };

  const openEditModal = (type: 'project' | 'story' | 'task', item: any) => {
    if (type === 'project') {
      setForm({ title: item.name, desc: item.description || '', date: item.dueDate || '', assignedTo: '', assignedBy: '', taskType: 'Feature' });
    } else if (type === 'story') {
      setForm({ title: item.title, desc: item.description || '', date: '', assignedTo: '', assignedBy: '', taskType: 'Feature' });
    } else {
      setForm({ title: item.title, desc: '', date: '', assignedTo: item.assignedTo || '', assignedBy: item.assignedBy || '', taskType: item.type || 'Feature' });
    }
    setModal({ isOpen: true, mode: 'edit', type, editId: item.id });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (modal.mode === 'create') {
      if (modal.type === 'project') {
        const description = form.desc.trim() || `Initialised on ${new Date().toLocaleDateString()}`;
        await fetch(`${API_URL}/projects`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.title, description, dueDate: form.date || null }),
        });
      } else if (modal.type === 'story' && modal.parentId) {
        await fetch(`${API_URL}/stories`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: form.title, description: form.desc, projectId: modal.parentId }),
        });
      } else if (modal.type === 'task' && modal.parentId) {
        await fetch(`${API_URL}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: form.title, 
            userStoryId: modal.parentId,
            assignedTo: form.assignedTo || null,
            assignedBy: form.assignedBy || null,
            type: form.taskType
          }),
        });
      }
    } else if (modal.mode === 'edit' && modal.editId) {
      if (modal.type === 'project') {
        const description = form.desc.trim() || `Initialised on ${new Date().toLocaleDateString()}`;
        await fetch(`${API_URL}/projects/${modal.editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: form.title, description, dueDate: form.date || null }),
        });
      } else if (modal.type === 'story') {
        await fetch(`${API_URL}/stories/${modal.editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: form.title, description: form.desc }),
        });
      } else if (modal.type === 'task') {
        await fetch(`${API_URL}/tasks/${modal.editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: form.title, 
            assignedTo: form.assignedTo || null,
            assignedBy: form.assignedBy || null,
            type: form.taskType
          }),
        });
      }
    }

    setModal({ isOpen: false, mode: 'create', type: 'project' });
    fetchProjects();
  };

  const updateTaskStatus = async (taskId: number, status: string) => {
    await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchProjects();
  };

  const deleteProject = async (id: number) => {
    if (window.confirm('Delete project?')) {
      await fetch(`${API_URL}/projects/${id}`, { method: 'DELETE' });
      if (selectedProject?.id === id) setSelectedProject(null);
      fetchProjects();
    }
  };

  const deleteStory = async (id: number) => {
    if (window.confirm('Delete story?')) {
      await fetch(`${API_URL}/stories/${id}`, { method: 'DELETE' });
      fetchProjects();
    }
  };

  const deleteTask = async (id: number) => {
    if (window.confirm('Delete task?')) {
      await fetch(`${API_URL}/tasks/${id}`, { method: 'DELETE' });
      fetchProjects();
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans relative">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 shadow-lg p-6 flex flex-col border-r border-gray-700">
        <h1 
          onClick={() => setSelectedProject(null)} 
          className="text-2xl font-bold text-blue-400 mb-8 tracking-wide cursor-pointer hover:text-blue-300 transition-colors"
        >
          Manage Pro
        </h1>
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Projects</h2>
          <button onClick={() => openModal('project')} className="text-blue-400 hover:text-blue-300 text-2xl font-bold leading-none">+</button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-2">
          {projects.map(p => (
            <div 
              key={p.id}
              className={`p-3 rounded-lg transition-all flex justify-between items-center group ${selectedProject?.id === p.id ? 'bg-gray-700 border-l-4 border-blue-500 text-blue-300 font-medium shadow-md' : 'hover:bg-gray-700 text-gray-300 hover:text-white'}`}
            >
              <span onClick={() => setSelectedProject(p)} className="flex-1 cursor-pointer truncate pr-2">{p.name}</span>
              <div className="relative shrink-0">
                <button 
                  onClick={(e) => toggleMenu(`project-${p.id}`, e)}
                  className="text-gray-500 hover:text-white px-1 py-1 rounded hover:bg-gray-600 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
                
                {openMenuId === `project-${p.id}` && (
                  <div className="absolute right-0 top-full mt-1 w-36 bg-gray-800 rounded-md shadow-2xl border border-gray-600 z-50 py-1 overflow-hidden" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setOpenMenuId(null); openEditModal('project', p); }} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 hover:text-white flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> Edit Project
                    </button>
                    <div className="h-px bg-gray-700 my-1"></div>
                    <button onClick={() => { setOpenMenuId(null); deleteProject(p.id); }} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg> Delete Project
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {projects.length === 0 && <p className="text-sm text-gray-500 italic mt-4">No projects yet.</p>}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto bg-gray-900">
        {selectedProject ? (
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-end mb-8 border-b border-gray-700 pb-4">
              <div>
                <h2 className="text-4xl font-bold text-white tracking-tight">{selectedProject.name}</h2>
                <p className="text-gray-400 mt-2 text-sm">{selectedProject.description}</p>
                {selectedProject.dueDate && <p className="text-orange-400 mt-1 text-sm font-semibold">Due: {selectedProject.dueDate}</p>}
              </div>
              <button 
                onClick={() => openModal('story', selectedProject.id)}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg shadow-lg hover:bg-blue-500 transition-all font-medium flex items-center gap-2"
              >
                <span>+</span> New User Story
              </button>
            </div>

            {selectedProject.stories?.length > 0 ? (
              <div className="space-y-8">
                {selectedProject.stories.map(story => (
                  <div key={story.id} className="bg-gray-800 rounded-xl shadow-xl border border-gray-700 p-6 overflow-hidden">
                    <div className="mb-6 group/story">
                      <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                          <span className="text-blue-400">❖</span> {story.title}
                        </h3>
                        
                        <div className="flex items-center gap-3 shrink-0 relative">
                          <button 
                            onClick={(e) => toggleMenu(`story-${story.id}`, e)}
                            className="text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-700 transition-colors"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                          </button>
                          
                          {openMenuId === `story-${story.id}` && (
                            <div className="absolute right-0 top-full mt-1 w-48 bg-gray-800 rounded-md shadow-2xl border border-gray-600 z-20 py-1 overflow-hidden" onClick={e => e.stopPropagation()}>
                              <button onClick={() => { setOpenMenuId(null); openModal('task', story.id); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-200 hover:bg-gray-700 hover:text-white flex items-center gap-2">
                                <span>+</span> Add Task
                              </button>
                              <button onClick={() => { setOpenMenuId(null); openEditModal('story', story); }} className="w-full text-left px-4 py-2.5 text-sm text-gray-200 hover:bg-gray-700 hover:text-white flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> Edit Story
                              </button>
                              <div className="h-px bg-gray-700 my-1"></div>
                              <button onClick={() => { setOpenMenuId(null); deleteStory(story.id); }} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg> Delete Story
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {story.description && (
                        <div className="mt-4 text-sm text-gray-300 leading-relaxed bg-gray-900/50 p-4 rounded-lg border border-gray-700/50 whitespace-pre-wrap w-full">
                          {story.description}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {['Todo', 'In Progress', 'Done'].map(status => (
                        <div key={status} className="bg-gray-900/50 rounded-lg p-4 border border-gray-700/50">
                          <h4 className="font-semibold text-gray-400 mb-4 uppercase text-xs tracking-widest flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${status === 'Todo' ? 'bg-red-400' : status === 'In Progress' ? 'bg-yellow-400' : 'bg-green-400'}`}></span>
                            {status}
                          </h4>
                          <div className="space-y-3">
                            {story.tasks?.filter(t => t.status === status).map(task => (
                              <div key={task.id} className={`p-4 rounded-lg border shadow-md flex flex-col gap-4 transition-colors group/task ${task.type === 'Bug' ? 'bg-gray-800/80 border-red-500/50 hover:border-red-400' : 'bg-gray-800 border-gray-600 hover:border-gray-500'}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <span className="font-medium text-gray-200 text-sm leading-snug">{task.title}</span>
                                  <div className="flex gap-2 items-center relative">
                                    {task.type === 'Bug' && (
                                      <span title="Bug" className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-xs font-bold border border-red-500/30 shrink-0">
                                        🐛 Bug
                                      </span>
                                    )}
                                    <button 
                                      onClick={(e) => toggleMenu(`task-${task.id}`, e)}
                                      className="text-gray-500 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                                    </button>
                                    
                                    {openMenuId === `task-${task.id}` && (
                                      <div className="absolute right-0 top-full mt-1 w-36 bg-gray-800 rounded-md shadow-2xl border border-gray-600 z-20 py-1 overflow-hidden" onClick={e => e.stopPropagation()}>
                                        <button onClick={() => { setOpenMenuId(null); openEditModal('task', task); }} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 hover:text-white flex items-center gap-2">
                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> Edit Task
                                        </button>
                                        <div className="h-px bg-gray-700 my-1"></div>
                                        <button onClick={() => { setOpenMenuId(null); deleteTask(task.id); }} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 flex items-center gap-2">
                                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg> Delete Task
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                {(task.assignedTo || task.assignedBy) && (
                                  <div className="text-xs text-gray-400 space-y-1 bg-gray-900/50 p-2 rounded border border-gray-700/50">
                                    {task.assignedTo && <div><span className="font-semibold text-gray-500">To:</span> {task.assignedTo}</div>}
                                    {task.assignedBy && <div><span className="font-semibold text-gray-500">By:</span> {task.assignedBy}</div>}
                                  </div>
                                )}
                                
                                <div className="flex justify-between mt-1 pt-3 border-t border-gray-700">
                                  {status !== 'Todo' ? (
                                    <button onClick={() => updateTaskStatus(task.id, status === 'Done' ? 'In Progress' : 'Todo')} className="text-xs font-medium text-gray-400 hover:text-blue-300 transition-colors">
                                      ← Move
                                    </button>
                                  ) : <div></div>}
                                  {status !== 'Done' && (
                                    <button onClick={() => updateTaskStatus(task.id, status === 'Todo' ? 'In Progress' : 'Done')} className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors ml-auto">
                                      Move →
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                            {story.tasks?.filter(t => t.status === status).length === 0 && (
                              <div className="text-xs text-gray-600 text-center py-6 border-2 border-dashed border-gray-700/50 rounded-lg">
                                Empty
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-gray-800 rounded-xl border border-dashed border-gray-700 mt-8">
                <div className="text-6xl mb-4 opacity-20">📊</div>
                <p className="text-xl text-gray-400 mb-6 font-medium">No active User Stories.</p>
                <button 
                  onClick={() => openModal('story', selectedProject.id)}
                  className="bg-blue-600/20 text-blue-400 px-6 py-3 rounded-lg font-medium hover:bg-blue-600/30 transition-colors border border-blue-500/30"
                >
                  Create your first User Story
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
            <h2 className="text-4xl font-bold text-white mb-8 tracking-tight">Organization Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map(p => {
                const totalStories = p.stories?.length || 0;
                const allTasks = p.stories?.flatMap(s => s.tasks || []) || [];
                const totalTasks = allTasks.length;
                const completedTasks = allTasks.filter(t => t.status === 'Done').length;
                const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

                return (
                  <div 
                    key={p.id} 
                    onClick={() => setSelectedProject(p)} 
                    className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 cursor-pointer hover:border-blue-500 transition-colors group relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 h-1 bg-blue-500/50 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-gray-100 group-hover:text-blue-400 transition-colors line-clamp-1 pr-2">{p.name}</h3>
                      {p.dueDate && (
                        <span className="text-xs font-semibold bg-gray-900 text-orange-400 px-2.5 py-1 rounded-md border border-gray-700 shrink-0">
                          Due: {p.dueDate}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-400 mb-6 line-clamp-2 min-h-[2.5rem]">{p.description}</p>
                    
                    <div className="space-y-4 pt-4 border-t border-gray-700/50">
                      <div className="flex justify-between text-sm text-gray-300">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                          Stories: <span className="font-bold text-white ml-1">{totalStories}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                          Tasks: <span className="font-bold text-white ml-1">{completedTasks}/{totalTasks}</span>
                        </span>
                      </div>
                      
                      <div className="w-full bg-gray-900 rounded-full h-2 border border-gray-700 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-400 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {projects.length === 0 && (
              <div className="text-center py-24 bg-gray-800 rounded-xl border border-dashed border-gray-700 mt-8">
                <div className="text-6xl mb-4 opacity-20">📊</div>
                <p className="text-xl text-gray-400 mb-6 font-medium">No active projects to monitor.</p>
                <button 
                  onClick={() => openModal('project')}
                  className="bg-blue-600/20 text-blue-400 px-6 py-3 rounded-lg font-medium hover:bg-blue-600/30 transition-colors border border-blue-500/30"
                >
                  Create your first Project
                </button>
              </div>
            )}

            {/* System Reports */}
            <div className="mt-12">
              <h2 className="text-2xl font-bold text-white mb-6 tracking-tight flex items-center gap-2">
                <span className="text-blue-400">⏱</span> Automated System Reports
              </h2>
              <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 max-h-64 overflow-y-auto">
                {reports.length > 0 ? (
                  <ul className="space-y-3">
                    {[...reports].reverse().slice(0, 8).map((report, idx) => (
                      <li key={idx} className="text-sm text-gray-300 font-mono bg-gray-900 p-3 rounded border border-gray-700/50 shadow-sm flex items-center gap-3">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        {report}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic text-sm">No automated reports generated yet. The background job runs every minute...</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Modal */}
      {modal.isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl shadow-2xl border border-gray-700 w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white capitalize">
                {modal.mode === 'create' ? 'Create' : 'Edit'} {modal.type === 'story' ? 'User Story' : modal.type}
              </h2>
            </div>
            
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  {modal.type === 'project' ? 'Project Name' : modal.type === 'story' ? 'Summary (Title)' : 'Task Title'} *
                </label>
                <input 
                  autoFocus
                  required
                  type="text" 
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder={modal.type === 'story' ? "Enter a brief summary..." : "Enter a title..."}
                />
              </div>

              {modal.type === 'story' && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Description (Optional)</label>
                  <textarea 
                    value={form.desc}
                    onChange={e => setForm({...form, desc: e.target.value})}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Add details, acceptance criteria, or context..."
                    rows={4}
                  />
                </div>
              )}

              {modal.type === 'project' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Description (Optional)</label>
                    <textarea 
                      value={form.desc}
                      onChange={e => setForm({...form, desc: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="Leave blank for auto-date"
                      rows={2}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Due Date (Optional)</label>
                    <input 
                      type="date" 
                      value={form.date}
                      onChange={e => setForm({...form, date: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </>
              )}

              {modal.type === 'task' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Task Type *</label>
                    <select 
                      value={form.taskType}
                      onChange={e => setForm({...form, taskType: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none"
                    >
                      <option value="Feature">Feature</option>
                      <option value="Bug">Bug</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Assigned To (Optional)</label>
                    <input 
                      type="text" 
                      value={form.assignedTo}
                      onChange={e => setForm({...form, assignedTo: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Assigned By (Optional)</label>
                    <input 
                      type="text" 
                      value={form.assignedBy}
                      onChange={e => setForm({...form, assignedBy: e.target.value})}
                      className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g. Jane Smith"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setModal({ isOpen: false, mode: 'create', type: 'project' })}
                  className="px-5 py-2.5 rounded-lg font-medium text-gray-300 hover:text-white hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:bg-blue-500 transition-colors"
                >
                  {modal.mode === 'create' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-green-600 border border-green-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-50 transition-all">
          <span className="text-2xl animate-bounce">🔔</span>
          <span className="font-semibold tracking-wide">{toast}</span>
        </div>
      )}
    </div>
  );
}
