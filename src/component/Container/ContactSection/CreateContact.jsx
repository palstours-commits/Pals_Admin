"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createContact,
  updateContact,
  clearContactError,
  clearContactMessage,
} from "../../../store/slice/contactusSlice";
import { notifyAlert } from "../../../utils/notificationService";

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "CANCELLED", "RESOLVED"];
const STAY_TYPE_OPTIONS = ["Standard", "Deluxe", "Premium", "Luxury"];
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const ACCOMMODATION_OPTIONS = [
  { _id: "Not Yet Decided", name: "Not Yet Decided" },
  { _id: "Only HomeStays/Bead & Breakfast", name: "Only HomeStays/Bead & Breakfast" },
  { _id: "Budget Hotels", name: "Budget Hotels" },
  { _id: "3 Star Hotels/ HouseBoat", name: "3 Star Hotels/ HouseBoat" },
  { _id: "4 Star Hotels/ HouseBoat", name: "4 Star Hotels/ HouseBoat" },
  { _id: "Luxury 5 Star Hotels/ HouseBoat", name: "Luxury 5 Star Hotels/ HouseBoat" },
  { _id: "HouseBoat Day Cruise", name: "HouseBoat Day Cruise" },
  { _id: "HouseBoat Overnight Stay & Cruise", name: "HouseBoat Overnight Stay & Cruise" },
];

const CreateContact = ({ contactData, onClose }) => {
  const dispatch = useDispatch();
  const usesStayFields = Boolean(contactData && (
    "name" in contactData || "arrivalDate" in contactData || "stayType" in contactData
  ));
  const accommodationOptions = usesStayFields
    ? STAY_TYPE_OPTIONS.map((name) => ({ _id: name, name }))
    : ACCOMMODATION_OPTIONS;
  const savedAccommodation = usesStayFields
    ? contactData.stayType
    : contactData?.accommodationType;
  const savedArrivalDate = contactData?.arrivalDate ?? contactData?.tentativeArrivalDate;

  const { actionLoading, error, message } = useSelector(
    (state) => state.contactus
  );

  const [formData, setFormData] = useState(() => ({
    name: contactData?.name ?? [contactData?.firstName, contactData?.lastName].filter(Boolean).join(" "),
    firstName: contactData?.firstName ?? "",
    lastName: contactData?.lastName ?? "",
    email: contactData?.email ?? "",
    mobile: contactData?.mobile ?? "",
    tentativeArrivalDate: savedArrivalDate?.split("T")[0] ?? "",
    departureDate: contactData?.departureDate?.split("T")[0] ?? "",
    numberOfNights: contactData?.numberOfNights ?? "",
    accommodationType: savedAccommodation ?? "",
    message: contactData?.tourDescription ?? contactData?.message ?? "",
    contactUsStatus: contactData?.contactUsStatus ?? "PENDING",
  }));
  const arrival = Date.parse(formData.tentativeArrivalDate);
  const departure = Date.parse(formData.departureDate);
  const nights = departure >= arrival ? (departure - arrival) / MILLISECONDS_PER_DAY : "";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (actionLoading) return;

    if (usesStayFields) {
      dispatch(updateContact({
        id: contactData._id,
        data: {
          name: formData.name.trim(),
          email: formData.email,
          mobile: formData.mobile,
          country: contactData.country,
          arrivalDate: formData.tentativeArrivalDate || null,
          departureDate: formData.departureDate || null,
          stayType: formData.accommodationType || null,
          numberOfGuests: contactData.numberOfGuests,
          tourDescription: formData.message,
          contactUsStatus: formData.contactUsStatus,
        },
      }));
      return;
    }

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      mobile: formData.mobile,
      tentativeArrivalDate: formData.tentativeArrivalDate,
      numberOfNights: formData.numberOfNights === "" ? "" : Number(formData.numberOfNights),
      accommodationType: formData.accommodationType,
      message: formData.message,
      contactUsStatus: formData.contactUsStatus,
    };
    if (contactData) {
      dispatch(updateContact({ id: contactData._id, data: payload }));
    } else {
      dispatch(createContact(payload));
    }
  };

  useEffect(() => {
    if (message) {
      notifyAlert({ title: "Success", message, type: "success" });
      dispatch(clearContactMessage());
      onClose();
    }
    if (error) {
      notifyAlert({ title: "Error", message: error, type: "error" });
      dispatch(clearContactError());
    }
  }, [message, error, dispatch, onClose]);

  return (
    <div className="m-6">
      <div className="p-6 max-w-7xl mx-auto bg-white rounded shadow">
        <h1
          className="text-2xl font-bold mb-6 pb-4 cursor-pointer"
          onClick={onClose}
        >
          ← {contactData ? "Update Contact" : "Create Contact"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium block mb-1">
                {usesStayFields ? "Name *" : "First Name *"}
              </label>
              <input
                name={usesStayFields ? "name" : "firstName"}
                value={usesStayFields ? formData.name : formData.firstName}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
              />
            </div>

            {!usesStayFields && (
              <div>
                <label className="text-sm font-medium block mb-1">
                  {contactData ? "Last Name" : "Last Name *"}
                </label>
                <input
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required={!contactData}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium block mb-1">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1">Mobile *</label>
              <input
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1">
                {usesStayFields ? "Arrival Date" : "Tentative Arrival Date"}
              </label>
              <input
                type="date"
                name="tentativeArrivalDate"
                value={formData.tentativeArrivalDate}
                onChange={handleChange}
                min={contactData ? undefined : new Date().toISOString().split("T")[0]}
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
              />
            </div>

            {usesStayFields && (
              <div>
                <label className="text-sm font-medium block mb-1">Departure Date</label>
                <input
                  type="date"
                  name="departureDate"
                  value={formData.departureDate}
                  onChange={handleChange}
                  min={formData.tentativeArrivalDate || undefined}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium block mb-1">Number of Nights</label>
              <input
                type="number"
                name="numberOfNights"
                value={usesStayFields ? nights : formData.numberOfNights}
                onChange={handleChange}
                readOnly={usesStayFields}
                min={contactData ? 0 : 1}
                max={contactData ? undefined : 99}
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-1">Accommodation Type</label>
              <select
                name="accommodationType"
                value={formData.accommodationType}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0 bg-white"
              >
                <option value="">Select Type of Stay</option>
                {savedAccommodation && !accommodationOptions.some((opt) => opt._id === savedAccommodation) && (
                  <option value={savedAccommodation}>{savedAccommodation}</option>
                )}
                {accommodationOptions.map((opt) => (
                  <option key={opt._id} value={opt._id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            {contactData && (
              <div>
                <label className="text-sm font-medium block mb-1">Status</label>
                <select
                  name="contactUsStatus"
                  value={formData.contactUsStatus}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0 bg-white"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Message</label>
            <textarea
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 outline-0"
            />
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800"
            >
              {actionLoading ? "Please wait..." : "Save Contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateContact;
