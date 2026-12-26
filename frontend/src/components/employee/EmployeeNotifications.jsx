
import React, { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/EmployeeNotifications.css";

const EmployeeNotifications = ({ tenant }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [readingId, setReadingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  // =====================================
  // API HEADERS
  // =====================================

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem("employeeToken");

    return {
      Authorization: `Bearer ${token}`,
      "x-tenant-subdomain": tenant?.subdomain || "",
    };
  }, [tenant?.subdomain]);

  // =====================================
  // FETCH UNREAD COUNT
  // =====================================

  const fetchUnreadCount = useCallback(async () => {
    if (!tenant?.subdomain || !localStorage.getItem("employeeToken")) {
      setUnreadCount(0);
      return;
    }

    try {
      const response = await api.get(
        "/notifications/unread-count",
        { headers: getHeaders() }
      );

      if (response.data?.success) {
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (err) {
      console.error("Unread Notification Count Error:", err);
    }
  }, [tenant?.subdomain, getHeaders]);

  // =====================================
  // FETCH NOTIFICATIONS
  // =====================================

  const fetchNotifications = useCallback(async () => {
    if (!tenant?.subdomain || !localStorage.getItem("employeeToken")) {
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/notifications/my",
        { headers: getHeaders() }
      );

      if (response.data?.success) {
        setNotifications(
          Array.isArray(response.data.notifications)
            ? response.data.notifications
            : []
        );

        // Fetch total unread count separately.
        // The notification list may be paginated.
        await fetchUnreadCount();
      }
    } catch (err) {
      console.error("Fetch Notifications Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [tenant?.subdomain, getHeaders, fetchUnreadCount]);

  // =====================================
  // CLEAR OLD TENANT NOTIFICATIONS
  // =====================================

  useEffect(() => {
    setNotifications([]);
    setUnreadCount(0);
    setError("");
    setIsOpen(false);

    if (tenant?.subdomain) {
      fetchUnreadCount();
    }
  }, [tenant?.subdomain, fetchUnreadCount]);

  // =====================================
  // AUTO REFRESH EVERY 15 SECONDS
  // =====================================

  useEffect(() => {
    if (!tenant?.subdomain) return;

    const interval = setInterval(() => {
      fetchUnreadCount();

      if (isOpen) {
        fetchNotifications();
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [
    tenant?.subdomain,
    isOpen,
    fetchUnreadCount,
    fetchNotifications,
  ]);

  // =====================================
  // TOGGLE NOTIFICATION DROPDOWN
  // =====================================

  const handleBellClick = async () => {
    const nextState = !isOpen;

    setIsOpen(nextState);

    if (nextState) {
      await fetchNotifications();
    }
  };

  // =====================================
  // MARK SINGLE NOTIFICATION AS READ
  // =====================================

  const handleMarkAsRead = async (notificationId) => {
    if (readingId || markingAll) return;

    try {
      setReadingId(notificationId);
      setError("");

      const response = await api.put(
        `/notifications/${notificationId}/read`,
        {},
        { headers: getHeaders() }
      );

      if (response.data?.success) {
        setNotifications((prev) =>
          prev.map((item) =>
            item._id === notificationId
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));

        await fetchUnreadCount();
      }
    } catch (err) {
      console.error("Mark Notification Read Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to mark notification as read."
      );
    } finally {
      setReadingId(null);
    }
  };

  // =====================================
  // MARK ALL NOTIFICATIONS AS READ
  // =====================================

  const handleMarkAllAsRead = async () => {
    if (markingAll || unreadCount === 0) return;

    try {
      setMarkingAll(true);
      setError("");

      const response = await api.put(
        "/notifications/read-all",
        {},
        { headers: getHeaders() }
      );

      if (response.data?.success) {
        setNotifications((prev) =>
          prev.map((item) => ({
            ...item,
            isRead: true,
          }))
        );

        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Mark All Notifications Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update notifications."
      );
    } finally {
      setMarkingAll(false);
    }
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div className="employee-notification-wrapper">

      {/* NOTIFICATION BELL */}

      <button
        type="button"
        className="employee-notification-bell"
        onClick={handleBellClick}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
      >
        <span className="employee-bell-icon">♧</span>

        {unreadCount > 0 && (
          <span className="employee-notification-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* NOTIFICATION DROPDOWN */}

      {isOpen && (
        <div className="employee-notification-dropdown">

          {/* HEADER */}

          <div className="employee-notification-header">
            <div>
              <h3>Notifications</h3>

              <span>
                {unreadCount} unread notifications
              </span>
            </div>

            <button
              type="button"
              className="employee-notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              ×
            </button>
          </div>

          {/* ACTIONS */}

          {unreadCount > 0 && (
            <div className="employee-notification-actions">
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={markingAll}
              >
                {markingAll ? "Updating..." : "Mark all as read"}
              </button>
            </div>
          )}

          {/* NOTIFICATION LIST */}

          <div className="employee-notification-list">

            {loading ? (
              <div className="employee-notification-empty">
                Loading notifications...
              </div>
            ) : error ? (
              <div className="employee-notification-error">
                {error}

                <button
                  type="button"
                  onClick={fetchNotifications}
                >
                  Retry
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="employee-notification-empty">
                <span className="employee-empty-bell">♧</span>

                <strong>No notifications yet</strong>

                <p>You're all caught up!</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`employee-notification-item ${
                    notification.isRead ? "read" : "unread"
                  }`}
                >
                  <div className="employee-notification-item-content">

                    <div className="employee-notification-item-title">
                      <strong>{notification.title}</strong>

                      {!notification.isRead && (
                        <span className="employee-notification-unread-dot"></span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    <span className="employee-notification-date">
                      {formatDate(notification.createdAt)}
                    </span>
                  </div>

                  {!notification.isRead && (
                    <button
                      type="button"
                      className="employee-notification-read-button"
                      onClick={() =>
                        handleMarkAsRead(notification._id)
                      }
                      disabled={
                        readingId === notification._id ||
                        markingAll
                      }
                    >
                      {readingId === notification._id
                        ? "Updating..."
                        : "Mark read"}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* FOOTER */}

          <div className="employee-notification-footer">
            <span>TenantOS Notifications</span>
          </div>

        </div>
      )}
    </div>
  );
};

export default EmployeeNotifications;
