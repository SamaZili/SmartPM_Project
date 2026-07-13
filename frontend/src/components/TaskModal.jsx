import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';

function TaskModal({ isOpen, onClose, onSuccess, projectId, task = null }) {
  const isEditing = task !== null;
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: '',
    complexity: 'Moyenne',
    size: 'Moyenne',
    status: 'todo',
    transactions: 0,
    entities: 0,
    team_exp: 'Faible',
    manager_exp: 'Faible',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setFormData({
        name: task.name || '',
        description: task.description || '',
        type: task.type || '',
        complexity: task.complexity || 'Moyenne',
        size: task.size || 'Moyenne',
        status: task.status || 'todo',
        transactions: task.transactions || 0,
        entities: task.entities || 0,
        team_exp: task.team_exp || 'Faible',
        manager_exp: task.manager_exp || 'Faible',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        type: '',
        complexity: 'Moyenne',
        size: 'Moyenne',
        status: 'todo',
        transactions: 0,
        entities: 0,
        team_exp: 'Faible',
        manager_exp: 'Faible',
      });
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Vérification que le nom n'est pas vide
    if (!formData.name.trim()) {
      setError('Le nom de la tâche est obligatoire');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      
      // Données à envoyer - FORCER l'envoi de 'name'
      const dataToSend = {
        name: formData.name.trim(),
        description: formData.description,
        type: formData.type,
        complexity: formData.complexity,
        size: formData.size,
        status: formData.status,
        transactions: parseInt(formData.transactions) || 0,
        entities: parseInt(formData.entities) || 0,
        team_exp: formData.team_exp,
        manager_exp: formData.manager_exp,
      };

      console.log('=== ENVOI DONNÉES ===');
      console.log('dataToSend:', dataToSend);
      
      if (isEditing) {
        await api.put(`/tasks/${task.id}`, dataToSend, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await api.post(`/projects/${projectId}/tasks`, dataToSend, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Erreur:', err);
      setError(err.response?.data?.message || 'Erreur lors de l\'opération');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 my-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {isEditing ? 'Modifier la tâche' : 'Nouvelle Tâche'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nom de la tâche *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Créer la page d'accueil"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Décrivez la tâche..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
              <input
                type="text"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Backend, Frontend"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Statut</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="todo">À faire</option>
                <option value="in_progress">En cours</option>
                <option value="done">Terminé</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Complexité</label>
              <select
                value={formData.complexity}
                onChange={(e) => setFormData({ ...formData, complexity: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Faible">Faible</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Haute">Haute</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Taille</label>
              <select
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Petite">Petite</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Grande">Grande</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre de transactions</label>
              <input
                type="number"
                value={formData.transactions}
                onChange={(e) => setFormData({ ...formData, transactions: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre d'entités</label>
              <input
                type="number"
                value={formData.entities}
                onChange={(e) => setFormData({ ...formData, entities: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Expérience équipe</label>
              <select
                value={formData.team_exp}
                onChange={(e) => setFormData({ ...formData, team_exp: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Faible">Faible</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Élevée">Élevée</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Expérience manager</label>
              <select
                value={formData.manager_exp}
                onChange={(e) => setFormData({ ...formData, manager_exp: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Faible">Faible</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Élevée">Élevée</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition font-semibold"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 transition font-semibold disabled:opacity-50"
            >
              {loading ? 'Enregistrement...' : (isEditing ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default TaskModal;