import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import TaskModal from '../components/TaskModal';
import api from '../services/api';
import { motion } from 'framer-motion';

function Project() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEstimateResult, setShowEstimateResult] = useState(null);

  useEffect(() => {
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProject(response.data.data);
      setTasks(response.data.data.tasks || []);
    } catch (err) {
      console.error('Erreur chargement projet:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await api.delete(`/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      loadProject();
    } catch (err) {
      console.error('Erreur suppression:', err);
      alert('Erreur lors de la suppression');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('⚠️ Êtes-vous sûr de vouloir supprimer ce projet et toutes ses tâches ?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await api.delete(`/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate('/dashboard');
    } catch (err) {
      console.error('Erreur suppression projet:', err);
      alert('Erreur lors de la suppression du projet');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleEstimate = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.post(
        `/projects/${id}/tasks/${taskId}/estimate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const estimation = response.data.estimation;
      setShowEstimateResult({
        taskId,
        hours: estimation.predicted_effort,
        confidence: estimation.confidence,
        taskName: estimation.task_name,
      });
      
      loadProject();
    } catch (err) {
      alert('Erreur lors de l\'estimation');
    }
  };

  const filteredTasks = filterStatus === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filterStatus);

  const getStatusColor = (status) => {
    switch (status) {
      case 'done': return 'bg-green-100 text-green-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'todo': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'done': return 'Terminé';
      case 'in_progress': return 'En cours';
      case 'todo': return 'À faire';
      default: return status;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">Projet non trouvé</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
          >
            Retour au tableau de bord
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Bouton retour */}
      <button
        onClick={() => navigate('/dashboard')}
        className="mb-6 text-blue-600 hover:text-blue-700 font-medium flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Retour au tableau de bord
      </button>

      {/* Infos projet */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{project.name}</h2>
            <p className="text-gray-600">{project.description || 'Aucune description'}</p>
          </div>
          <div className="flex gap-2">
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${
              project.status === 'termine' ? 'bg-green-100 text-green-700' :
              project.status === 'en_cours' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {project.status === 'termine' ? 'Terminé' :
               project.status === 'en_cours' ? 'En cours' :
               'En attente'}
            </span>
            {/* ✅ BOUTON SUPPRIMER PROJET */}
            <button
              onClick={handleDeleteProject}
              className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition flex items-center gap-2"
              title="Supprimer le projet"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Supprimer
            </button>
          </div>
        </div>
        <div className="flex gap-6 text-sm text-gray-600">
          <span>Créé le {new Date(project.created_at).toLocaleDateString('fr-FR')}</span>
          <span>{tasks.length} tâche(s)</span>
          <span>{tasks.filter(t => t.status === 'done').length} terminée(s)</span>
        </div>
      </motion.div>

      {/* Statistiques des tâches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-600">À faire</p>
          <p className="text-2xl font-bold text-gray-800">{tasks.filter(t => t.status === 'todo').length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-600">En cours</p>
          <p className="text-2xl font-bold text-blue-600">{tasks.filter(t => t.status === 'in_progress').length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <p className="text-sm text-gray-600">Terminées</p>
          <p className="text-2xl font-bold text-green-600">{tasks.filter(t => t.status === 'done').length}</p>
        </div>
      </div>

      {/* Tâches */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-800">Liste des Tâches</h3>
        <button
          onClick={() => {
            setEditingTask(null);
            setShowTaskModal(true);
          }}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition shadow-md flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Ajouter une tâche
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterStatus === 'all' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Toutes ({tasks.length})
          </button>
          <button
            onClick={() => setFilterStatus('todo')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterStatus === 'todo' ? 'bg-gray-100 text-gray-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            À faire ({tasks.filter(t => t.status === 'todo').length})
          </button>
          <button
            onClick={() => setFilterStatus('in_progress')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterStatus === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            En cours ({tasks.filter(t => t.status === 'in_progress').length})
          </button>
          <button
            onClick={() => setFilterStatus('done')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filterStatus === 'done' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Terminées ({tasks.filter(t => t.status === 'done').length})
          </button>
        </div>
      </div>

      {/* Modal résultat estimation IA */}
      {showEstimateResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
          >
            <div className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Estimation IA</h3>
              <p className="text-gray-600 mb-4">Tâche : {showEstimateResult.taskName}</p>
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-6 mb-4">
                <p className="text-4xl font-bold text-purple-600">{showEstimateResult.hours}h</p>
                <p className="text-sm text-gray-600 mt-2">Confiance : {(showEstimateResult.confidence * 100).toFixed(0)}%</p>
              </div>
              <button
                onClick={() => setShowEstimateResult(null)}
                className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-xl hover:from-purple-600 hover:to-indigo-700 transition font-semibold"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Liste des tâches */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h4 className="text-xl font-semibold text-gray-700 mb-2">Aucune tâche</h4>
          <p className="text-gray-600 mb-6">Créez votre première tâche pour ce projet</p>
          <button
            onClick={() => {
              setEditingTask(null);
              setShowTaskModal(true);
            }}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-cyan-700 transition"
          >
            Créer une tâche
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h4 className="text-lg font-semibold text-gray-800">{task.name}</h4>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusLabel(task.status)}
                    </span>
                    {task.complexity && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                        {task.complexity}
                      </span>
                    )}
                    {task.size && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                        {task.size}
                      </span>
                    )}
                  </div>
                  {task.description && (
                    <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                  )}
                  <div className="flex gap-4 text-sm text-gray-500 flex-wrap">
                    {task.type && <span>Type: {task.type}</span>}
                    {task.transactions > 0 && <span>{task.transactions} transactions</span>}
                    {task.entities > 0 && <span>{task.entities} entités</span>}
                    {task.estimated_hours && <span>⏱️ {task.estimated_hours}h estimées</span>}
                  </div>
                </div>
                <div className="flex gap-2 ml-4 flex-wrap">
                  {/* ✅ BOUTON ESTIMATION IA */}
                  <button
                    onClick={() => handleEstimate(task.id)}
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition shadow-md flex items-center gap-2 text-sm"
                    title="Estimer avec l'IA"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    IA
                  </button>
                  <button
                    onClick={() => handleEditTask(task)}
                    className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition text-sm font-medium"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal de tâche */}
      <TaskModal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
        }}
        onSuccess={loadProject}
        projectId={id}
        task={editingTask}
      />
    </Layout>
  );
}

export default Project;