
"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./enquiries.module.css";

type ApiMessage = {
  id: string;
  senderId: string;
  type: "TEXT" | "VOICE";
  content: string | null;
  transcript?: string | null;
  mediaUrl?: string | null;
  duration?: number | null;
  moderationStatus?: string;
  createdAt: string;
};

type ApiEnquiry = {
  id: string;
  customer?: {
    fullName?: string | null;
  } | null;
  customerName?: string | null;
  serviceName?: string | null;
  status: "OPEN" | "CLOSED";
  lastMessage?: string | null;
  lastMessageAt?: string | null;
  updatedAt?: string | null;
  createdAt?: string;
  messages?: ApiMessage[];
};

type Message = {
  id: string;
  sender: "customer" | "vendor";
  text?: string;
  time: string;
  type: "text" | "voice";
  audioUrl?: string;
};

type Enquiry = {
  id: string;
  customerName: string;
  customerInitials: string;
  serviceName: string;
  status: "OPEN" | "CLOSED";
  lastMessage?: string;
  time?: string;
  createdAt?: string;
  messages: Message[];
};

function formatTime(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function mapMessage(
  message: ApiMessage,
  currentUserId: string
): Message {
  return {
    id: message.id,
    sender:
      message.senderId === currentUserId
        ? "vendor"
        : "customer",
    text: message.content || message.transcript || undefined,
    time: formatTime(message.createdAt),
    type: message.type === "VOICE" ? "voice" : "text",
    audioUrl: message.mediaUrl || undefined,
  };
}

function mapEnquiry(
  item: ApiEnquiry,
  currentUserId: string
): Enquiry {
  const customerName =
    item.customer?.fullName ||
    item.customerName ||
    "Customer";

  const approvedMessages = (
    item.messages || []
  ).filter(
    (message) =>
      !message.moderationStatus ||
      message.moderationStatus === "APPROVED"
  );

  const messages = approvedMessages.map(
    (message) =>
      mapMessage(message, currentUserId)
  );

  const latestMessage =
    messages[messages.length - 1];

  return {
    id: item.id,
    customerName,
    customerInitials: getInitials(customerName),
    serviceName:
      item.serviceName || "Service enquiry",
    status: item.status,
    lastMessage:
      item.lastMessage ||
      latestMessage?.text ||
      (latestMessage?.type === "voice"
        ? "Voice note"
        : "New enquiry"),
    time: formatTime(
      item.lastMessageAt ||
      item.updatedAt ||
      item.createdAt
    ),
    createdAt: item.createdAt,
    messages,
  };
}

export default function VendorEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const loadEnquiries = useCallback(async () => {
    try {
      const response = await fetch("/api/enquiries", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load enquiries."
        );
      }

      const userId = result.currentUserId;
      setCurrentUserId(userId);

      const mapped: Enquiry[] = (
        result.enquiries || []
      ).map((item: ApiEnquiry) =>
        mapEnquiry(item, userId)
      );

      setEnquiries(mapped);

      setSelectedId((current) => {
        if (
          current &&
          mapped.some((item) => item.id === current)
        ) {
          return current;
        }

        return mapped[0]?.id || "";
      });

      setError("");
    } catch (err) {
      console.error("Load enquiries error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load enquiries."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();

    const interval = window.setInterval(() => {
      loadEnquiries();
    }, 15000);

    return () => window.clearInterval(interval);
  }, [loadEnquiries]);

  const selectedEnquiry = enquiries.find(
    (item) => item.id === selectedId
  );

  // Load the selected conversation's approved messages.
  useEffect(() => {
    if (!selectedId || !currentUserId) return;

    let cancelled = false;

    const loadMessages = async () => {
      try {
        const response = await fetch(
          `/api/enquiries/${selectedId}/messages`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load messages."
          );
        }

        if (cancelled) return;

        const messages: Message[] = (
          result.messages || []
        ).map((item: ApiMessage) =>
          mapMessage(item, currentUserId)
        );

        setEnquiries((current) =>
          current.map((item) =>
            item.id === selectedId
              ? { ...item, messages }
              : item
          )
        );
      } catch (err) {
        console.error("Load messages error:", err);
      }
    };

    loadMessages();

    return () => {
      cancelled = true;
    };
  }, [selectedId, currentUserId]);

  const getCustomerName = (enquiry: Enquiry) =>
    enquiry.customerName || "Customer";

  const getCustomerInitials = (enquiry: Enquiry) =>
    enquiry.customerInitials ||
    getInitials(getCustomerName(enquiry));

  const getServiceName = (enquiry: Enquiry) =>
    enquiry.serviceName || "Service enquiry";

  // Send a real text message to the database.
  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();

    if (
      !trimmedMessage ||
      !selectedEnquiry ||
      isSending
    ) {
      return;
    }

    setIsSending(true);
    setError("");

    try {
      const response = await fetch(
        `/api/enquiries/${selectedEnquiry.id}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: trimmedMessage,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to send message."
        );
      }

      const savedMessage = mapMessage(
        result.data,
        currentUserId
      );

      setEnquiries((current) =>
        current.map((item) =>
          item.id === selectedEnquiry.id
            ? {
                ...item,
                lastMessage: trimmedMessage,
                time: savedMessage.time,
                messages: [
                  ...item.messages,
                  savedMessage,
                ],
              }
            : item
        )
      );

      setMessage("");
    } catch (err) {
      console.error("Send message error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to send message. Please try again."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  // Voice recording is not yet supported by the API.
  const handleVoiceUnavailable = () => {
    alert(
      "Voice messages are not available yet. You can send text messages for now."
    );
  };

  if (isLoading) {
    return (
      <section className={styles.page}>
        <div className={styles.loadingState}>
          <div className={styles.loadingSpinner} />
          <p>Loading enquiries...</p>
        </div>
      </section>
    );
  }

  if (error && enquiries.length === 0) {
    return (
      <section className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1>Enquiries</h1>
            <p>
              Communicate with customers who enquire
              about your services.
            </p>
          </div>
        </div>

        <div className={styles.emptyState}>
          <h2>Unable to load enquiries</h2>
          <p>{error}</p>
          <button
            type="button"
            onClick={loadEnquiries}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (!selectedEnquiry) {
    return (
      <section className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1>Enquiries</h1>
            <p>
              Communicate with customers who enquire
              about your services.
            </p>
          </div>

          <div className={styles.enquiryCount}>
            0 enquiries
          </div>
        </div>

        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>♙</div>
          <h2>No enquiries yet</h2>
          <p>
            When a customer contacts your business,
            their enquiry will appear here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      {/* PAGE HEADER */}
      <div className={styles.header}>
        <div>
          <h1>Enquiries</h1>
          <p>
            Communicate with customers who enquire
            about your services.
          </p>
        </div>

        <div className={styles.enquiryCount}>
          {enquiries.length}{" "}
          {enquiries.length === 1
            ? "enquiry"
            : "enquiries"}
        </div>
      </div>

      {/* ENQUIRY AREA */}
      <div className={styles.enquiryLayout}>
        {/* CONVERSATION LIST */}
        <aside className={styles.conversationList}>
          {enquiries.map((enquiry) => (
            <button
              key={enquiry.id}
              type="button"
              className={`${styles.conversationItem} ${
                enquiry.id === selectedId
                  ? styles.conversationActive
                  : ""
              }`}
              onClick={() => setSelectedId(enquiry.id)}
            >
              <div className={styles.conversationTop}>
                <div className={styles.customerInfo}>
                  <div className={styles.customerAvatar}>
                    {getCustomerInitials(enquiry)}
                  </div>

                  <div>
                    <strong>
                      {getCustomerName(enquiry)}
                    </strong>
                    <span>
                      {getServiceName(enquiry)}
                    </span>
                  </div>
                </div>

                <span className={styles.time}>
                  {enquiry.time || ""}
                </span>
              </div>

              <div className={styles.conversationBottom}>
                <p>
                  {enquiry.lastMessage || "New enquiry"}
                </p>

                <span
                  className={
                    enquiry.status === "OPEN"
                      ? styles.openBadge
                      : styles.closedBadge
                  }
                >
                  {enquiry.status === "OPEN"
                    ? "Open"
                    : "Closed"}
                </span>
              </div>
            </button>
          ))}
        </aside>

        {/* CHAT */}
        <section className={styles.chatPanel}>
          {/* CHAT HEADER */}
          <div className={styles.chatHeader}>
            <div className={styles.customerHeader}>
              <div className={styles.customerHeaderAvatar}>
                {getCustomerInitials(selectedEnquiry)}
              </div>

              <div>
                <h2>
                  {getCustomerName(selectedEnquiry)}
                </h2>
                <p>
                  {getServiceName(selectedEnquiry)}
                </p>
              </div>
            </div>

            <span className={styles.chatStatus}>
              {selectedEnquiry.status}
            </span>
          </div>

          {/* MESSAGES */}
          <div className={styles.messages}>
            {selectedEnquiry.messages.length === 0 ? (
              <div className={styles.noMessages}>
                <p>
                  No messages yet. Start the
                  conversation with the customer.
                </p>
              </div>
            ) : (
              selectedEnquiry.messages.map((item) => (
                <div
                  key={item.id}
                  className={
                    item.sender === "vendor"
                      ? styles.messageRowVendor
                      : styles.messageRowCustomer
                  }
                >
                  <div
                    className={
                      item.sender === "vendor"
                        ? styles.messageVendor
                        : styles.messageCustomer
                    }
                  >
                    {item.type === "text" && item.text && (
                      <p>{item.text}</p>
                    )}

                    {item.type === "voice" && item.audioUrl && (
                      <audio
                        controls
                        src={item.audioUrl}
                      />
                    )}

                    <span>{item.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* MESSAGE COMPOSER */}
          {selectedEnquiry.status === "OPEN" ? (
            <div className={styles.composer}>
              <button
                type="button"
                className={styles.voiceButton}
                onClick={handleVoiceUnavailable}
                title="Voice messages are coming soon"
                aria-label="Voice messages are coming soon"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 14a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v4a3 3 0 0 0 3 3Z" />
                  <path d="M19 11a7 7 0 0 1-14 0" />
                  <path d="M12 18v3" />
                  <path d="M8 21h8" />
                </svg>
              </button>

              <textarea
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                onKeyDown={handleKeyDown}
                placeholder="Write a message..."
                rows={1}
                maxLength={3000}
              />

              <button
                type="button"
                className={styles.sendButton}
                onClick={handleSendMessage}
                disabled={
                  !message.trim() || isSending
                }
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          ) : (
            <div className={styles.closedMessage}>
              This enquiry is closed.
            </div>
          )}

          {error && (
            <p
              role="alert"
              style={{ color: "#c0392b", padding: "8px 12px" }}
            >
              {error}
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
