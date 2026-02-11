import { useState } from "react";
import { useEventRegistration } from "../hooks/useEventRegistration";

// Example usage in your Student Events component
const EventCard = ({ event }: { event: any }) => {
  const [registrationStatus, setRegistrationStatus] = useState(event.registrationStatus);
  const { handleRegister, registering } = useEventRegistration();

  const onRegisterClick = async () => {
    try {
      await handleRegister(event._id, () => {
        setRegistrationStatus("pending");
      });
    } catch (error) {
      // Handle error (show toast, etc.)
    }
  };

  const getButtonText = () => {
    if (registering === event._id) return "Registering...";
    if (registrationStatus === "pending") return "Pending Approval";
    if (registrationStatus === "approved") return "Registered";
    return "Register Now";
  };

  const isDisabled = 
    registering === event._id || 
    registrationStatus === "pending" || 
    registrationStatus === "approved";

  return (
    <div className="event-card">
      <h3>{event.title}</h3>
      <p>{event.description}</p>
      
      <button
        onClick={onRegisterClick}
        disabled={isDisabled}
        className={`register-btn ${isDisabled ? 'disabled' : ''}`}
      >
        {getButtonText()}
      </button>
    </div>
  );
};

export default EventCard;