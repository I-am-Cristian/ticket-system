import React, { useState } from 'react';

export default function PatientView({ onTicketCreated, lastEvent }) {
  const [serviceType, setServiceType] = useState('General');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [lastTicketId, setLastTicketId] = useState(null);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ serviceType }),
      });

      if (response.ok) {
        const data = await response.json();
        setLastTicketId(data.id);
        setMessage({
          type: 'success',
          text: `Turno creado exitosamente! ID: ${data.id}`,
        });
        onTicketCreated();
      } else {
        const error = await response.json();
        setMessage({
          type: 'error',
          text: `Error: ${error.message || 'No se pudo crear el turno'}`,
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Error de conexión: ${error.message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Paciente</h2>
      <form onSubmit={handleCreateTicket}>
        <div className="input-group">
          <input
            type="text"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            placeholder="Tipo de servicio (ej: General)"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isLoading}
          >
            {isLoading ? 'Creando...' : 'Tomar Turno'}
          </button>
        </div>
      </form>

      {message && (
        <div style={{
          padding: '10px',
          marginTop: '10px',
          borderRadius: '6px',
          background: message.type === 'success' ? '#f0fff4' : '#fff5f5',
          color: message.type === 'success' ? '#22543d' : '#9b2c2c',
          border: `1px solid ${message.type === 'success' ? '#c6f6d5' : '#fed7d7'}`,
        }}>
          {message.text}
        </div>
      )}

      {lastTicketId && (
        <div style={{ marginTop: '15px', padding: '10px', background: '#ebf8ff', borderRadius: '6px' }}>
          <strong>Último turno:</strong> {lastTicketId}
        </div>
      )}

      <div style={{ marginTop: '15px' }}>
        <h3>Último evento</h3>
        <div style={{ 
          padding: '10px', 
          background: '#f7fafc', 
          borderRadius: '6px',
          fontSize: '14px',
          minHeight: '40px'
        }}>
          {lastEvent ? (
            <div>
              <div><strong>Tipo:</strong> {lastEvent.type}</div>
              <div><strong>Mensaje:</strong> {lastEvent.message}</div>
              <div style={{ color: '#718096', fontSize: '12px' }}>
                {lastEvent.timestamp?.toLocaleTimeString()}
              </div>
            </div>
          ) : (
            'Esperando eventos...'
          )}
        </div>
      </div>
    </div>
  );
}