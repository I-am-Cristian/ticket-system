import React, { useRef, useEffect } from 'react';

export default function TicketDisplay({ 
  tickets, 
  currentTicket, 
  lastEvent, 
  isConnected,
  events 
}) {
  const logEndRef = useRef(null);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [events]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'created': return '#4299e1';
      case 'called': return '#48bb78';
      case 'attended': return '#9f7aea';
      case 'cancelled': return '#fc8181';
      default: return '#a0aec0';
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="card">
      <div className="status-header">
        <h2>Estado del Sistema</h2>
        <span style={{ 
          fontSize: '14px', 
          color: isConnected ? '#48bb78' : '#fc8181',
          fontWeight: '500'
        }}>
          {isConnected ? '● Conectado' : '○ Desconectado'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div>
          <h3>Todos los Turnos ({tickets?.length || 0})</h3>
          <div className="ticket-list" style={{ maxHeight: '250px' }}>
            {tickets?.length > 0 ? (
              tickets.slice().reverse().map(ticket => (
                <div 
                  key={ticket.id} 
                  className={`ticket-item status-${ticket.status?.toLowerCase()}`}
                >
                  <div>
                    <strong>#{ticket.queuePosition}</strong> - {ticket.serviceType}
                    <span style={{ fontSize: '12px', color: '#718096', marginLeft: '10px' }}>
                      {ticket.id.slice(0, 8)}...
                    </span>
                  </div>
                  <span className={`status-badge ${ticket.status?.toLowerCase()}`}>
                    {ticket.status}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: '#718096', padding: '20px' }}>
                No hay turnos registrados
              </div>
            )}
          </div>
        </div>

        <div>
          <h3>Eventos en Tiempo Real</h3>
          <div className="events-log" style={{ maxHeight: '250px' }}>
            {events.length > 0 ? (
              events.slice(-15).map((event, index) => (
                <div 
                  key={index} 
                  className={`event ${event.type?.toLowerCase().replace('_', '-') || ''}`}
                >
                  <span className="time">{formatTime(event.timestamp)}</span>
                  <span>{event.message || event.type}</span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: '#718096' }}>
                Esperando eventos...
              </div>
            )}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>

      {currentTicket && (
        <div style={{ 
          marginTop: '15px',
          padding: '15px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '8px',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '14px', opacity: 0.8 }}>Turno Llamado</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
              #{currentTicket.queuePosition} - {currentTicket.serviceType}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>
              ID: {currentTicket.id}
            </div>
          </div>
          <div style={{ fontSize: '48px' }}></div>
        </div>
      )}
    </div>
  );
}