import React, { useState } from 'react';

export default function ReceptionView({ onTicketCalled, currentTicket, tickets }) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleCallNext = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/tickets/next', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMessage({
          type: 'success',
          text: `Turno llamado: ${data.ticket.id}`,
        });
        onTicketCalled();
      } else {
        const error = await response.json();
        setMessage({
          type: 'error',
          text: `${error.error || 'No se pudo llamar el turno'}`,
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

  const createdTickets = tickets?.filter(t => t.status === 'CREATED') || [];
  const calledTickets = tickets?.filter(t => t.status === 'CALLED') || [];

  return (
    <div className="card">
      <h2>Recepción</h2>
      
      <button 
        className="btn btn-success"
        onClick={handleCallNext}
        disabled={isLoading || createdTickets.length === 0}
        style={{ width: '100%', marginBottom: '15px' }}
      >
        {isLoading ? 'Llamando...' : `Llamar Siguiente (${createdTickets.length} en cola)`}
      </button>

      {message && (
        <div style={{
          padding: '10px',
          marginBottom: '15px',
          borderRadius: '6px',
          background: message.type === 'success' ? '#f0fff4' : '#fff5f5',
          color: message.type === 'success' ? '#22543d' : '#9b2c2c',
          border: `1px solid ${message.type === 'success' ? '#c6f6d5' : '#fed7d7'}`,
        }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
        <div>
          <h3> En cola ({createdTickets.length})</h3>
          <div className="ticket-list" style={{ maxHeight: '150px' }}>
            {createdTickets.slice(0, 10).map(ticket => (
              <div key={ticket.id} className="ticket-item status-created">
                <span>#{ticket.queuePosition} - {ticket.serviceType}</span>
                <span className="status-badge created">CREATED</span>
              </div>
            ))}
            {createdTickets.length > 10 && (
              <div style={{ textAlign: 'center', color: '#718096', padding: '5px' }}>
                ... y {createdTickets.length - 10} más
              </div>
            )}
          </div>
        </div>
        <div>
          <h3>Llamados ({calledTickets.length})</h3>
          <div className="ticket-list" style={{ maxHeight: '150px' }}>
            {calledTickets.slice(0, 10).map(ticket => (
              <div key={ticket.id} className="ticket-item status-called">
                <span>#{ticket.queuePosition} - {ticket.serviceType}</span>
                <span className="status-badge called">CALLED</span>
              </div>
            ))}
            {calledTickets.length > 10 && (
              <div style={{ textAlign: 'center', color: '#718096', padding: '5px' }}>
                ... y {calledTickets.length - 10} más
              </div>
            )}
          </div>
        </div>
      </div>

      {currentTicket && (
        <div style={{ 
          marginTop: '15px', 
          padding: '15px', 
          background: '#f0fff4',
          borderRadius: '8px',
          border: '2px solid #48bb78'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#718096' }}>TURNO ACTUAL</div>
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#22543d' }}>
              #{currentTicket.queuePosition}
            </div>
            <div style={{ color: '#2d3748' }}>
              {currentTicket.serviceType} - {currentTicket.id}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}