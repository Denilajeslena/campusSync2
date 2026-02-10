import { useEffect, useState } from "react";
import StudentRegistrationModal from "../components/StudentRegistrationModal";
import StudentDashboard from "./student/Dashboard";
import { api } from "../lib/api";

export default function StudentApp() {
  const [studentId, setStudentId] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);

  useEffect(() => {
    // Replace with actual auth logic
    const id = localStorage.getItem("studentId") || "";
    setStudentId(id);
    if (id) {
      api.get(`/student/profile/${id}`).then(res => {
        if (!res.data) setShowModal(true);
        setProfileChecked(true);
      });
    }
  }, []);

  if (!profileChecked) return <div>Loading...</div>;

  return (
    <>
      <StudentRegistrationModal isOpen={showModal} onClose={() => setShowModal(false)} studentId={studentId} />
      {!showModal && <StudentDashboard />}
    </>
  );
}
