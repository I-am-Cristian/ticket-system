import { useState, useEffect, useRef } from 'react';

export default function useSSE() {
  const [isConnected, setIsConnected] = useState(false);
  const [events, setEvents] = useState([]);
  const eventSourceRef = useRef(null);

  const connect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    try {
      const eventSource = new EventSource('/api/events');
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setIsConnected(true);
        console.log('SSE Conectado');
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Evento recibido:', data);
          setEvents(prev => [...prev, { ...data, timestamp: new Date() }]);
        } catch (e) {
          console.error('Error parsing event:', e);
        }
      };

      eventSource.addEventListener('TICKET_CREATED', (event) => {
        try {
          const data = JSON.parse(event.data);
          setEvents(prev => [...prev, { ...data, timestamp: new Date() }]);
        } catch (e) {
          console.error('Error parsing TICKET_CREATED:', e);
        }
      });

      eventSource.addEventListener('TICKET_CALLED', (event) => {
        try {
          const data = JSON.parse(event.data);
          setEvents(prev => [...prev, { ...data, timestamp: new Date() }]);
        } catch (e) {
          console.error('Error parsing TICKET_CALLED:', e);
        }
      });

      eventSource.addEventListener('QUEUE_UPDATED', (event) => {
        try {
          const data = JSON.parse(event.data);
          setEvents(prev => [...prev, { ...data, timestamp: new Date() }]);
        } catch (e) {
          console.error('Error parsing QUEUE_UPDATED:', e);
        }
      });

      eventSource.onerror = () => {
        setIsConnected(false);
        console.error('Error en SSE');
        // Intentar reconectar después de 5 segundos
        setTimeout(() => {
          if (eventSourceRef.current) {
            connect();
          }
        }, 5000);
      };

    } catch (error) {
      console.error('Error creating EventSource:', error);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return { isConnected, events, connect, eventSource: eventSourceRef.current };
}