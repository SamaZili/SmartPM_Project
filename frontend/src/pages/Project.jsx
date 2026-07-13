import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import TaskModal from '../components/TaskModal';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

function Project() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showEstimateResult, setShowEstimateResult] = useState(null);

  useEffect(() => { loadProject(); }, [id]);

  const loadProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setProject(response.data.data);
      setTasks(response.data.data.tasks || []);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Supprimer cette tâche ?')) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/tasks/${taskId}`, { headers: { Authorization: `Bearer ${token}` } });
      loadProject();
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('⚠️ Supprimer ce projet et toutes ses tâches ?')) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      navigate('/dashboard');
    } catch (err) {
      alert('Erreur');
    }
  };

  const handleEstimate = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.post(`/projects/${id}/tasks/${taskId}/estimate`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setShowEstimateResult(response.data.estimation);
      loadProject();
    } catch (err) {
      alert('Erreur lors de l\'estimation');
    }
  };

  const filteredTasks = filterStatus === 'all' ? tasks : tasks.filter(t => t.status === filterStatus);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'done': return <span className="badge-success">✓ Terminée</span>;
      case 'in_progress': return <span className="badge-info"> En cours</span>;
      case 'todo': return <span className="badge-warning">⏳ À faire</span>;
      default: return <span className="badge-warning">{status}</span>;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-violet-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-20">
          <div className="bg-gradient-to-br from-rose-100 to-red-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Projet non trouvé</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-primary mt-4">Retour au tableau de bord</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <button onClick={() => navigate('/dashboard')} className="text-violet-400 hover:text-violet-300 font-medium flex items-center gap-2 mb-4 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Retour
              </button>
              <h2 className="text-4xl font-bold text-gray-800 mb-3">{project.name}</h2>
              <p className="text-gray-600 text-lg mb-4">{project.description || 'Aucune description'}</p>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Créé le {new Date(project.created_at).toLocaleDateString('fr-FR')}
                </span>
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  {tasks.length} tâche(s)
                </span>
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {tasks.filter(t => t.status === 'done').length} terminée(s)
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              {project.status === 'termine' 
                ? <span className="badge-success text-sm px-4 py-2">✓ Terminé</span>
                : <span className="badge-info text-sm px-4 py-2">↻ En cours</span>
              }
              <button onClick={handleDeleteProject} className="btn-danger flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'À faire', value: tasks.filter(t => t.status === 'todo').length, gradient: 'from-gray-400 to-slate-500', shadow: 'shadow-gray-500/30', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'En cours', value: tasks.filter(t => t.status === 'in_progress').length, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/30', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
            { label: 'Terminées', value: tasks.filter(t => t.status === 'done').length, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/30', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
          ].map((stat, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="glass-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium mb-1">{stat.label}</p>
                  <p className="text-4xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className={`bg-gradient-to-br ${stat.gradient} p-4 rounded-xl shadow-lg ${stat.shadow}`}>
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tasks */}
        <div className="glass-card p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              Liste des Tâches
            </h3>
            <button onClick={() => { setEditingTask(null); setShowTaskModal(true); }} className="btn-primary flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Ajouter une tâche
            </button>
          </div>

          {/* Filtres */}
          <div className="flex gap-3 flex-wrap mb-8">
            {[
              { key: 'all', label: 'Toutes', color: 'violet' },
              { key: 'todo', label: 'À faire', color: 'gray' },
              { key: 'in_progress', label: 'En cours', color: 'blue' },
              { key: 'done', label: 'Terminées', color: 'emerald' },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setFilterStatus(filter.key)}
                className={`px-6 py-3 rounded-xl font-medium transition-all ${
                  filterStatus === filter.key
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30'
                    : 'bg-white/50 text-gray-700 hover:bg-white/80'
                }`}
              >
                {filter.label} ({filter.key === 'all' ? tasks.length : tasks.filter(t => t.status === filter.key).length})
              </button>
            ))}
          </div>

          {/* Modal IA */}
          <AnimatePresence>
            {showEstimateResult && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowEstimateResult(null)}>
                <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="glass-card w-full max-w-md p-8" onClick={(e) => e.stopPropagation()}>
                  <div className="text-center">
                    <div className="bg-gradient-to-r from-violet-500 to-indigo-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-violet-500/30">
                      <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Estimation IA</h3>
                    <p className="text-gray-600 mb-6">Tâche : <span className="font-semibold">{showEstimateResult.task_name}</span></p>
                    <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-2xl p-8 mb-6 border border-violet-100">
                      <p className="text-5xl font-bold text-violet-600 mb-2">{showEstimateResult.predicted_effort}h</p>
                      <p className="text-sm text-gray-600">Confiance : {(showEstimateResult.confidence * 100).toFixed(0)}%</p>
                    </div>
                    <button onClick={() => setShowEstimateResult(null)} className="btn-primary w-full">Fermer</button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tasks list */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-gradient-to-br from-violet-100 to-indigo-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h4 className="text-2xl font-bold text-gray-800 mb-2">Aucune tâche</h4>
              <p className="text-gray-600 mb-6 text-lg">Créez votre première tâche</p>
              <button onClick={() => { setEditingTask(null); setShowTaskModal(true); }} className="btn-primary">Créer une tâche</button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h4 className="text-xl font-bold text-gray-800">{task.name || task.title}</h4>
                        {getStatusBadge(task.status)}
                        {task.complexity && <span className="badge-primary">{task.complexity}</span>}
                        {task.size && <span className="badge-warning">{task.size}</span>}
                      </div>
                      {task.description && <p className="text-gray-600 text-sm mb-4">{task.description}</p>}
                      <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
                        {task.type && <span>Type: {task.type}</span>}
                        {task.transactions > 0 && <span>{task.transactions} transactions</span>}
                        {task.entities > 0 && <span>{task.entities} entités</span>}
                        {task.estimated_hours && <span>⏱️ {task.estimated_hours}h estimées</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button onClick={() => handleEstimate(task.id)} className="btn-primary !px-4 !py-2 !text-sm flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        IA
                      </button>
                      <button onClick={() => { setEditingTask(task); setShowTaskModal(true); }} className="bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition text-sm font-medium">Modifier</button>
                      <button onClick={() => handleDeleteTask(task.id)} className="btn-danger !px-4 !py-2 !text-sm">Supprimer</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TaskModal isOpen={showTaskModal} onClose={() => { setShowTaskModal(false); setEditingTask(null); }} onSuccess={loadProject} projectId={id} task={editingTask} />
    </Layout>
  );
}

export default Project;