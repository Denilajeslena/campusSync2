// import axios from "axios"; // Removed, not needed
import { api } from "../lib/api";

export const loginUser = async (
  email: string,
  password: string,
  deviceId: string
) => {
  const res = await api.post("/auth/login", {
    email,
    password,
    deviceId,
  });

  return res.data; // 🔥 VERY IMPORTANT
};

export const registerUser = async (
  name: string,
  email: string,
  password: string,
  role: string,
  clubId: string,
  // New ministry registration fields
  firstName?: string,
  lastName?: string,
  registerNumber?: string,
  phoneNumber?: string,
  yearOfStudy?: string,
  residencyType?: string,
  hostelName?: string,
  roomNumber?: string,
  wardenName?: string,
  wardenPhone?: string,
  busNumber?: string,
  busTime?: string,
  talents?: string[],
  fieldOfInterest?: string[],
  spiritualCommitment?: string
) => {
  const res = await api.post("/auth/register", {
    name,
    email,
    password,
    role,
    clubId,
    // Ministry registration fields
    firstName,
    lastName,
    registerNumber,
    phoneNumber,
    yearOfStudy,
    residencyType,
    hostelName,
    roomNumber,
    wardenName,
    wardenPhone,
    busNumber,
    busTime,
    talents,
    fieldOfInterest,
    spiritualCommitment
  });
  return res.data;
};