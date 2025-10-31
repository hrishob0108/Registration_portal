import React, { useState } from "react";
import axios from "axios";
import "./RegisterPage.css";

const RegisterPage = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    teamName: "",
    leadName: "",
    leadEmail: "",
    accomdation: "",
    hostelName: "",
    roomNumber: "",
    members: Array(4).fill({ name: "", email: "", accomdation: "", hostelName: "", roomNumber: "" }),
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...formData.members];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setFormData({ ...formData, members: newMembers });
  };

  const validateStep = (currentStep) => {
    const emailRegex = /^\S+@\S+\.\S+$/;
    const newErrors = {};

    // Step 1: Team name
    if (currentStep === 1) {
      if (!formData.teamName.trim()) {
        newErrors.teamName = "Team name is required.";
      }
    }

    // Step 2: Lead details
    if (currentStep === 2) {
      if (!formData.leadName.trim()) {
        newErrors.leadName = "Lead name is required.";
      }
      if (!formData.leadEmail || !emailRegex.test(formData.leadEmail)) {
        newErrors.leadEmail = "Please enter a valid lead email.";
      }
      if (!formData.accomdation) {
        newErrors.accomdation = "Accommodation is required.";
      }
      if (formData.accomdation === "Hosteler") {
        if (!formData.hostelName.trim()) newErrors.hostelName = "Hostel name is required.";
        if (!formData.roomNumber.trim()) newErrors.roomNumber = "Room number is required.";
      }
    }

    // Steps 3–6: Member details
    if (currentStep >= 3 && currentStep <= 6) {
      const idx = currentStep - 3;
      const mem = formData.members[idx];

      if (!mem.name.trim()) {
        newErrors[`memberName${idx}`] = `Member ${idx + 1} name is required.`;
      }
      if (!mem.email || !emailRegex.test(mem.email)) {
        newErrors[`memberEmail${idx}`] = `Please enter a valid email for Member ${idx + 1}.`;
      }
      if (!mem.accomdation) {
        newErrors[`memberAccomdation${idx}`] = `Please select accommodation for Member ${idx + 1}.`;
      }
      if (mem.accomdation === "Hosteler") {
        if (!mem.hostelName.trim()) newErrors[`memberHostel${idx}`] = `Hostel name required for Member ${idx + 1}.`;
        if (!mem.roomNumber.trim()) newErrors[`memberRoom${idx}`] = `Room number required for Member ${idx + 1}.`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all steps before submission
    let allValid = true;
    for (let i = 1; i <= 6; i++) {
      if (!validateStep(i)) allValid = false;
    }
    if (!allValid) return;

    try {
      const res = await axios.post("http://localhost:5002/api/register", formData);
      setMessage(res.data.message + " | Team ID: " + res.data.id);

      // reset form
      setFormData({
        teamName: "",
        leadName: "",
        leadEmail: "",
        accomdation: "",
        hostelName: "",
        roomNumber: "",
        members: Array(4).fill({ name: "", email: "", accomdation: "", hostelName: "", roomNumber: "" }),
      });
      setErrors({});
      setStep(1);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error submitting form");
    }
  };

  return (
    <div className="register-container">
      <form onSubmit={handleSubmit} className="register-form" autoComplete="off">
        
        {step === 1 && (
          <div className="step">
            <h2 className="title">Team Name</h2>
            <input
              type="text"
              name="teamName"
              placeholder="Team Name"
              value={formData.teamName}
              onChange={handleChange}
              required
            />
            {errors.teamName && <p className="error">{errors.teamName}</p>}
            <button type="button" className="next-btn" onClick={nextStep}>
              Next: Lead
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="step">
            <h2 className="lead">Lead Details</h2>
            <input
              type="text"
              name="leadName"
              value={formData.leadName}
              onChange={handleChange}
              placeholder="Lead Name"
              required
            />
            {errors.leadName && <p className="error">{errors.leadName}</p>}

            <input
              type="email"
              name="leadEmail"
              value={formData.leadEmail}
              onChange={handleChange}
              placeholder="Lead Email"
              required
            />
            {errors.leadEmail && <p className="error">{errors.leadEmail}</p>}

            <select name="accomdation" value={formData.accomdation} onChange={handleChange} required>
              <option value="">Select Accommodation</option>
              <option value="Hosteler">Hosteler</option>
              <option value="Dayscholar">Dayscholar</option>
            </select>
            {errors.accomdation && <p className="error">{errors.accomdation}</p>}

            {formData.accomdation === "Hosteler" && (
              <>
                <input
                  type="text"
                  name="hostelName"
                  value={formData.hostelName}
                  onChange={handleChange}
                  placeholder="Hostel Name"
                />
                {errors.hostelName && <p className="error">{errors.hostelName}</p>}

                <input
                  type="text"
                  name="roomNumber"
                  value={formData.roomNumber}
                  onChange={handleChange}
                  placeholder="Room Number"
                />
                {errors.roomNumber && <p className="error">{errors.roomNumber}</p>}
              </>
            )}

            <div className="nav-buttons">
              <button type="button" onClick={prevStep}>Back</button>
              <button type="button" onClick={nextStep}>Next: Member 1</button>
            </div>
          </div>
        )}

        {[3, 4, 5, 6].includes(step) && (() => {
          const idx = step - 3;
          const mem = formData.members[idx];
          return (
            <div key={idx} className="step step-member">
              <h2 className="member">Member {idx + 1}</h2>
              <input
                type="text"
                value={mem.name}
                placeholder="Name"
                onChange={(e) => handleMemberChange(idx, "name", e.target.value)}
                required
              />
              {errors[`memberName${idx}`] && <p className="error">{errors[`memberName${idx}`]}</p>}

              <input
                type="email"
                value={mem.email}
                placeholder="Email"
                onChange={(e) => handleMemberChange(idx, "email", e.target.value)}
                required
              />
              {errors[`memberEmail${idx}`] && <p className="error">{errors[`memberEmail${idx}`]}</p>}

              <select
                value={mem.accomdation}
                onChange={(e) => handleMemberChange(idx, "accomdation", e.target.value)}
                required
              >
                <option value="">Select Accommodation</option>
                <option value="Hosteler">Hosteler</option>
                <option value="Dayscholar">Dayscholar</option>
              </select>
              {errors[`memberAccomdation${idx}`] && <p className="error">{errors[`memberAccomdation${idx}`]}</p>}

              {mem.accomdation === "Hosteler" && (
                <>
                  <input
                    type="text"
                    value={mem.hostelName}
                    placeholder="Hostel Name"
                    onChange={(e) => handleMemberChange(idx, "hostelName", e.target.value)}
                  />
                  {errors[`memberHostel${idx}`] && <p className="error">{errors[`memberHostel${idx}`]}</p>}

                  <input
                    type="text"
                    value={mem.roomNumber}
                    placeholder="Room Number"
                    onChange={(e) => handleMemberChange(idx, "roomNumber", e.target.value)}
                  />
                  {errors[`memberRoom${idx}`] && <p className="error">{errors[`memberRoom${idx}`]}</p>}
                </>
              )}

              <div className="nav-buttons">
                <button type="button" onClick={prevStep}>Back</button>
                {step < 6 ? (
                  <button type="button" onClick={nextStep}>Next Member</button>
                ) : (
                  <button type="submit" className="submit-btn">Submit Team</button>
                )}
              </div>
            </div>
          );
        })()}

        {message && (
          <p className={`message ${message.includes("successfully") ? "success" : "error"}`}>
            {message}
          </p>
        )}
      </form>
    </div>
  );
};

export default RegisterPage;
