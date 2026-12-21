"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bed, Layers, MapPin, ListTree, Package } from "lucide-react";

import StatCard from "../../../common/AnimatedNumber";
import { Calendar } from "../../../common/Calendar";
import { BookingList } from "../../../common/BookingList";
import {
  getDashboardBookings,
  getDashboardCounts,
  getDashboardRecent,
} from "../../../store/slice/dashboardSlice";
import { statusColor } from "../../../utils/customColorCreate";
import { Link } from "react-router-dom";

const statsConfig = [
  {
    key: "bookingCount",
    label: "Bookings",
    icon: Bed,
    iconBg: "bg-red-500",
    iconColor: "text-white",
  },
  {
    key: "menuCount",
    label: "Menus",
    icon: Layers,
    iconBg: "bg-red-100",
    iconColor: "text-red-500",
  },
  {
    key: "zoneCount",
    label: "Zones",
    icon: MapPin,
    iconBg: "bg-red-100",
    iconColor: "text-red-500",
  },
  {
    key: "subMenuCount",
    label: "Sub Menus",
    icon: ListTree,
    iconBg: "bg-red-100",
    iconColor: "text-red-500",
  },
  {
    key: "packageCount",
    label: "Packages",
    icon: Package,
    iconBg: "bg-red-100",
    iconColor: "text-red-500",
  },
];

const tabs = [
  { key: "enquiry", label: "Enquiries", path: "/enquiry" },
  { key: "booking", label: "Bookings", path: "/booking" },
  { key: "contactus", label: "Contact Us", path: "/contact" },
];

const HomeSection = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const { counts, loading, bookings, recent, recentType, recentLoading, recentError } = useSelector(
    (state) => state.dashboard,
  );
  const isRecentLoading = recentLoading || recentType !== activeTab.key;

  useEffect(() => {
    dispatch(getDashboardCounts());
    dispatch(getDashboardBookings());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getDashboardRecent(activeTab.key));
  }, [dispatch, activeTab.key]);

  const handleCalendarChange = (date) => {
    const formatDate = (date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };
    dispatch(getDashboardBookings(formatDate(date)));
  };

  return (
    <div className="px-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
        {statsConfig?.map((item) => {
          const Icon = item.icon;
          return (
            <StatCard
              key={item.key}
              value={counts?.[item.key] || 0}
              label={item.label}
              icon={<Icon className={`h-6 w-6 ${item.iconColor}`} />}
              iconBg={item.iconBg}
              loading={loading}
            />
          );
        })}
      </div>
      <div className="grid md:grid-cols-2 my-10 gap-6">
        <div className=" rounded-2xl bg-white p-6 shadow-md">
          <Calendar onChange={handleCalendarChange} />
          <div className="my-6 h-px bg-gray-100" />
          <BookingList item={bookings} />
        </div>
        <div className="min-w-0 bg-white rounded-xl shadow p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <h2 className="text-lg font-semibold">Reservation Stats</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab.key === tab.key}
                  className={`pb-1 border-b-2 transition ${
                    activeTab.key === tab.key
                      ? "border-green-600 text-green-600"
                      : "border-transparent text-gray-500"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          {isRecentLoading ? (
            <div role="status" className="text-center text-gray-500 py-6">
              Loading recent activity…
            </div>
          ) : recentError ? (
            <div role="alert" className="text-center text-red-700 py-6">
              {recentError}
            </div>
          ) : recent.length > 0 ? (
            <ul className="divide-y divide-gray-200 border-t border-gray-200">
              {recent.map((item) => {
                const name = item.name?.trim() || item.fullName?.trim() ||
                  [item.firstName?.trim(), item.lastName?.trim()].filter(Boolean).join(" ");
                const status = item.contactUsStatus || item.enquiryStatus || "";
                const date = new Date(item.date || item.createdAt || item.arrivalDate || NaN);
                const hasDate = Number.isFinite(date.getTime());

                return (
                  <li key={item._id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-sm">
                    <div className="min-w-0 space-y-0.5 wrap-anywhere">
                      <div className="font-medium text-gray-800">{name || "—"}</div>
                      <div className="text-gray-600">{item.email || "—"}</div>
                      <div className="text-gray-600">{item.phone || item.mobile || "—"}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 text-right">
                      {hasDate ? (
                        <time dateTime={date.toISOString()} className="whitespace-nowrap text-gray-600 tabular-nums">
                          {date.toLocaleDateString("en-GB")}
                        </time>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusColor(status)}`}>
                        {status || "—"}
                      </span>
                      <Link to={activeTab.path} className="text-blue-600 hover:underline">
                        View
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center text-gray-400 py-6">
              No recent data found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomeSection;
