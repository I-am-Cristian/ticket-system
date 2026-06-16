import React, { useState, useEffect } from 'react';
import useSSE from './hooks/useSSE';
import TicketDisplay from './components/TicketDisplay';
import PatientView from './components/PatientView';
import ReceptionView from './components/ReceptionView';

function App() {
  const [tickets, setTickets] = useState([]);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [lastEvent, setLastEvent] = useState(null);
  const { isConnected, events, connect } = useSSE();

  useEffect(() => {
    fetchTickets();
    connect();
  }, []);

  useEffect(() => {
    if (events.length > 0) {
      const latest = events[events.length - 1];
      setLastEvent(latest);
      
      if (latest.type === 'TICKET_CALLED' && latest.data) {
        setCurrentTicket(latest.data);
        fetchTickets();
      } else if (latest.type === 'TICKET_CREATED') {
        fetchTickets();
      }
    }
  }, [events]);

  const fetchTickets = async () => {
    try {
      const response = await fetch('/api/tickets');
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const handleTicketCreated = () => {
    fetchTickets();
  };

  const handleTicketCalled = () => {
    fetchTickets();
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Sistema de Turnos</h1>
        <p>Clínica - Sala de Espera Digital</p>
        <div style={{ marginTop: '10px' }}>
          <span className={isConnected ? 'connected' : 'disconnected'}></span>
          <span style={{ color: 'white', fontSize: '14px' }}>
            {isConnected ? 'Conectado en tiempo real' : 'Desconectado'}
          </span>
        </div>
      </header>

      <div className="grid">
        <PatientView 
          onTicketCreated={handleTicketCreated}
          lastEvent={lastEvent}
        />
        <ReceptionView 
          onTicketCalled={handleTicketCalled}
          currentTicket={currentTicket}
          tickets={tickets}
        />
      </div>

      <div style={{ marginTop: '20px' }}>
        <TicketDisplay 
          tickets={tickets}
          currentTicket={currentTicket}
          lastEvent={lastEvent}
          isConnected={isConnected}
          events={events}
        />
      </div>
    </div>
  );
}