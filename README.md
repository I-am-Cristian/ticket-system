# ticket-system

### Contexto
Una clínica desea digitalizar su sala de espera. Los pacientes pueden tomar un turno desde una aplicación web y visualizar en tiempo real cuál es el turno que está siendo llamado. La recepción puede llamar al siguiente turno disponible


## Características

- Creación de turnos por tipo de servicio
- Visualización en tiempo real del turno llamado
- Llamado de siguiente turno desde recepción
- Notificaciones en tiempo real via SSE
- Cliente concurrente para pruebas de carga
- Interfaz React responsive

## Arquitectura

En este caso como vemos en el diagrama se opto por usar un apigateway para envio de informacion y en el Backend se trabajara el sistema de turnos, se plantea tambien una arquitectura que tendra una interfaz grafica para el usurio.

![alt text](resources/Diagrama.jpg)

### Uso

git clone <repo-url>

cd ticket-system

cd backend

mvn clean install

mvn spring-boot:run

Servidor: http://localhost:8080

cd frontend

npm install

npm run dev

Aplicación: http://localhost:5173


cd concurrent-client

mvn clean compile

mvn exec:java "-Dexec.mainClass=com.clinic.client.ConcurrentTicketClient"

### Endpoints API

Método	Endpoint	Descripción

POST	/api/tickets	Crear turno

GET	/api/tickets	Listar turnos

POST	/api/tickets/next	Llamar siguiente

GET	/api/events	Conectar 

Paciente: Selecciona servicio y toma un turno

Recepción: Llama al siguiente turno en cola

Visualización: Todos ven actualizaciones en tiempo real

### Cliente concurrente

Para el cliente se usan hilos donde se realizan multiples peticiones al backend para que verifique y gestine como se maneja el conjunto de peticiones y tiempos.

![alt text](resources/image.png)

### Frontend

![alt text](resources/front.png)

### Backend

![alt text](resources/back.png)
