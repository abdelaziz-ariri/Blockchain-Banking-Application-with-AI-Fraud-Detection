import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Admin() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('accounts');

  useEffect(() => {
    if (activeTab === 'accounts') {
      fetchAccounts();
    } else {
      fetchBlockchain();
    }
  }, [activeTab]);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('bancaire_token');
      const response = await fetch('http://localhost:3000/api/admin/accounts', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des comptes');
      }

      const data = await response.json();
      setAccounts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBlockchain = async () => {
  try {
    const token = localStorage.getItem('bancaire_token');

    // URL de l'API Gateway pour récupérer tous les blocs
    const response = await fetch('http://localhost:3000/api/admin/blockchain', {
      headers: {
        'Authorization': `Bearer ${token}` // ton token admin
      }
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la récupération de la blockchain');
    }
      const data = await response.json();
      setBlocks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('fr-FR');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Administration</h1>
          <p className="text-gray-600 mt-1">Panel d'administration de la blockchain bancaire</p>
        </div>

        {/* Navigation par onglets */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              onClick={() => setActiveTab('accounts')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'accounts'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Comptes
            </button>
            <button
              onClick={() => setActiveTab('blockchain')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'blockchain'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Blockchain
            </button>
          </nav>
        </div>

        <div className="px-6 py-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Gestion des Comptes</h2>
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID Compte
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Solde
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Création
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {accounts.map((account) => (
                      <tr key={account.accountId} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                          {account.accountId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {account.ownerId}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {account.balance.toFixed(2)} €
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {account.currency}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(account.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'blockchain' && (
  <div>
    <h2 className="text-lg font-semibold text-gray-900 mb-4">Explorateur de Blockchain</h2>
    <div className="space-y-4">
      {blocks.map((block, index) => (
        <div key={block.hash} className="border border-gray-200 rounded-lg p-4">
          {/* Header du bloc */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-medium text-gray-900">Bloc #{index}</h3>
              <p className="text-xs text-gray-500 mt-1">
                Hash: <span className="font-mono">{block.hash}</span>
              </p>
              <p className="text-xs text-gray-500">
                Hash précédent: <span className="font-mono">{index > 0 ? blocks[index - 1].hash : 'N/A'}</span>
              </p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {block.transactions?.length || 0} transactions
            </span>
          </div>

          {/* Infos bloc */}
          <div className="mt-3">
            <p className="text-xs text-gray-500">
              Timestamp: {formatDate(block.timestamp)}
            </p>
            
          </div>
          {/* Transactions */}
          {block.transactions && block.transactions.length > 0 && (
            <div className="mt-3">
              <h4 className="text-xs font-medium text-gray-900 mb-2">Transactions:</h4>
              <div className="space-y-2">
                {block.transactions.map((tx, txIndex) => (
                  <div key={txIndex} className="bg-gray-50 rounded p-2">
                    <p className="text-xs font-mono text-gray-600">
                      TX Hash: {tx.hash}
                    </p>
                    <p className="text-xs text-gray-500">
                      From: {tx.from}
                    </p>
                    <p className="text-xs text-gray-500">
                      To: {tx.to}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
)}

        </div>
      </div>
    </div>
  );
}


export default Admin;