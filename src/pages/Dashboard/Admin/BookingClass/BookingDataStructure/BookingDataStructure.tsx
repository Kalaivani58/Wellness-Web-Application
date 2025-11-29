import React from "react";
import ActiveBookings from "./ActiveBookings/ActiveBookings";
import CancelledBookings from "./CancelledBookings/CancelledBookings";

interface BookingDataStructureProps {
  activeSubTab: "Active" | "Cancelled";
}

const BookingDataStructure: React.FC<BookingDataStructureProps> = ({
  activeSubTab,
}) => {
  return (
    <>
      {activeSubTab === "Active" && <ActiveBookings />}
      {activeSubTab === "Cancelled" && <CancelledBookings />}
    </>
  );
};

export default BookingDataStructure;