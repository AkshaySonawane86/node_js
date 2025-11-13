import React, { useEffect, useState, useCallback } from "react";
import AttendanceCircle from "./AttendanceCircle";
import { clockIn, clockOut } from "../services/AttendanceServices";

const AttendanceCard = ({ userId }) => {
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const shiftStart = new Date();
  shiftStart.setHours(9, 30, 0, 0);
  const shiftEnd = new Date();
  shiftEnd.setHours(19, 0, 0, 0);
  const totalShiftMs = shiftEnd - shiftStart;

 
  useEffect(() => {
    const savedClockIn = localStorage.getItem(`isClockedIn_${userId}`);
    const savedTime = localStorage.getItem(`clockInTime_${userId}`);

    if (savedClockIn === "true" && savedTime) {
      setIsClockedIn(true);
      setClockInTime(new Date(savedTime));
    }
  }, [userId]);


  useEffect(() => {
    let interval;
    if (isClockedIn && clockInTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = now - clockInTime;
        setElapsedTime(diff);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isClockedIn, clockInTime]);

  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  
  const handleAutoClockOut = useCallback(async () => {
    try {
      await clockOut(userId);
      setIsClockedIn(false);
      localStorage.setItem(`isClockedIn_${userId}`, "false");
      localStorage.removeItem(`clockInTime_${userId}`);
    } catch (err) {
      console.error("Auto clock-out failed:", err);
    }
  }, [userId]);

 
  const handleClockInOut = async () => {
    try {
      if (!isClockedIn) {
        await clockIn(userId);
        const now = new Date();
        setIsClockedIn(true);
        setClockInTime(now);
        setElapsedTime(0);
        localStorage.setItem(`isClockedIn_${userId}`, "true");
        localStorage.setItem(`clockInTime_${userId}`, now.toISOString());
      } else {
        await handleAutoClockOut();
      }
    } catch (err) {
      const message =
        (err.response && err.response.data && err.response.data.message) ||
        err.message ||
        "Something went wrong!";
      setErrorMessage(message);
    }
  };

 
  useEffect(() => {
    if (!isClockedIn) return;

    const now = new Date();
    const autoClockOutTime = new Date();
    autoClockOutTime.setHours(19, 0, 0, 0);

    const timeUntilAutoClockOut = autoClockOutTime - now;

    if (timeUntilAutoClockOut <= 0) {
      handleAutoClockOut();
      return;
    }

    const timer = setTimeout(() => {
      handleAutoClockOut();
    }, timeUntilAutoClockOut);

    return () => clearTimeout(timer);
  }, [isClockedIn, handleAutoClockOut]);

  const progressValue = Math.min((elapsedTime / totalShiftMs) * 100, 100);
  const productionTime = formatTime(elapsedTime);

  return (
    <div className="flex-fill p-3 w-100 bg-white mx-1 mt-3 pt-3 rounded shadow-sm">
      <div className="mb-4 text-center">
        <h6 className="fw-medium text-gray-5 mb-1">Attendance</h6>
        <h4>{new Date().toLocaleTimeString()}</h4>
      </div>

      <AttendanceCircle value={progressValue} time={productionTime} />

      <div className="text-center d-flex flex-column justify-content-center align-items-center">
        <div className="badge badge-dark w-30 badge-md mb-3">
          Production: {productionTime}
        </div>

        <button
          type="button"
          className={`btn w-50 d-block my-2 ${isClockedIn ? "btn-danger" : "btn-warning"}`}
          onClick={handleClockInOut}
        >
          {isClockedIn ? "Clock Out" : "Clock In"}
        </button>

        {errorMessage && <div className="text-danger mb-2">{errorMessage}</div>}
      </div>
    </div>
  );
};

export default AttendanceCard;
