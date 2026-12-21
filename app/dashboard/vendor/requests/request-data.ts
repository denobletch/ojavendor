export type RequestStatus =
  | "new"
  | "in-progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type RequestItem = {
  id: string;
  customerInitials: string;
  customerName: string;
  service: string;
  requestNumber: string;
  preferredTime: string;
  location: string;
  status: RequestStatus;
  description: string;
  customerNotes: string;
  phone: string;
};

export const defaultRequests: RequestItem[] = [
  {
    id: "OV-240522-01",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240522",
    preferredTime: "Tomorrow · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "new",
    description:
      "There is a steady leak beneath the bathroom sink. Water collects whenever the tap is used.",
    customerNotes:
      "Please call at the estate gate. Parking is available beside Block C.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240522-02",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240522",
    preferredTime: "Tomorrow · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "new",
    description: "Bathroom pipe repair requested by the customer.",
    customerNotes: "Please contact me before arriving.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240522-03",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240522",
    preferredTime: "Tomorrow · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "new",
    description: "Bathroom pipe repair requested by the customer.",
    customerNotes: "Please contact me before arriving.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240522-04",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240522",
    preferredTime: "Tomorrow · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "new",
    description: "Bathroom pipe repair requested by the customer.",
    customerNotes: "Please contact me before arriving.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240523",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240523",
    preferredTime: "Tomorrow · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "in-progress",
    description: "Bathroom pipe repair currently in progress.",
    customerNotes: "Please call before arriving.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240524",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240524",
    preferredTime: "Yesterday · 10:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "completed",
    description: "Bathroom pipe repair completed.",
    customerNotes: "Thank you.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240525",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240525",
    preferredTime: "Monday · 9:00am–12:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "rejected",
    description: "Bathroom pipe repair request.",
    customerNotes: "Please contact me if another slot becomes available.",
    phone: "+234 806 555 0142",
  },
  {
    id: "OV-240526",
    customerInitials: "AO",
    customerName: "Ada Okafor",
    service: "Bathroom pipe leak",
    requestNumber: "OV-240526",
    preferredTime: "Monday · 2:00pm–4:00pm",
    location: "14 Admiralty Way, Lekki Phase 1",
    status: "cancelled",
    description: "Bathroom pipe repair request.",
    customerNotes: "I no longer need this service.",
    phone: "+234 806 555 0142",
  },
];

export const REQUEST_STORAGE_KEY =
  "ojavendor-request-statuses";