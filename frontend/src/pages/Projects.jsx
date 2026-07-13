import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ProjectModal from '../components/ProjectModal';
import api from '../services/api';
import { motion } from 'framer-motion';

function Projects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get('/projects', { headers: { Authorization: `Bearer ${token}` } });
      setProjects(response.data.data);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Supprimer ce projet ?')) return;
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/projects/${projectId}`, { headers: { Authorization: `Bearer ${token}` } });
      loadProjects();
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const filteredProjects = filterStatus === 'all' 
    ? projects 
    : projects.filter(p => p.status === filterStatus);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-violet-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Liste des Projets</h1>
            <p className="text-gray-400">Gérez l'ensemble de vos projets et suivez leur avancement</p>
          </div>
          <button
            onClick={() => { setEditingProject(null); setShowModal(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nouveau Projet
          </button>
        </div>

        {/* Filtres */}
        <div className="glass-card p-6">
          <div className="flex gap-3 flex-wrap">
            {[
              { key: 'all', label: 'Tous', count: projects.length, color: 'violet' },
              { key: 'en_cours', label: 'En cours', count: projects.filter(p => p.status === 'en_cours').length, color: 'blue' },
              { key: 'termine', label: 'Terminés', count: projects.filter(p => p.status === 'termine').length, color: 'emerald' },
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
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredProjects.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="bg-gradient-to-br from-violet-100 to-indigo-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
            </div>
            <p className="text-gray-600 mb-6 text-xl">Aucun projet trouvé</p>
            <button onClick={() => setShowModal(true)} className="btn-primary">
              Créer votre premier projet
            </button>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-violet-50 to-indigo-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">NOM DU PROJET</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">DESCRIPTION</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">TÂCHES</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">STATUT</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredProjects.map((project, index) => (
                    <motion.tr
                      key={project.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-800">{project.name}</p>
                          <p className="text-sm text-gray-500">{new Date(project.created_at).toLocaleDateString('fr-FR')}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">{project.description || '-'}</td>
                      <td className="px-6 py-4 text-gray-600">{project.tasks?.length || 0}</td>
                      <td className="px-6 py-4">
                        {project.status === 'termine' 
                          ? <span className="badge-success">✓ Terminé</span>
                          : <span className="badge-info">↻ En cours</span>
                        }
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => navigate(`/projects/${project.id}`)} className="text-violet-600 hover:text-violet-700 font-medium text-sm">
                            Voir
                          </button>
                          <button onClick={() => { setEditingProject(project); setShowModal(true); }} className="text-indigo-600 hover:text-indigo-700 font-medium text-sm">
                            Modifier
                          </button>
                          <button onClick={() => handleDelete(project.id)} className="text-rose-600 hover:text-rose-700 font-medium text-sm">
                            Supprimer
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ProjectModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingProject(null); }}
        onSuccess={() => { setShowModal(false); setEditingProject(null); loadProjects(); }}
        project={editingProject}
      />
    </Layout>
  );
}

export default Projects;