"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createPackage,
  updatePackage,
  clearPackageError,
  clearPackageMessage,
  deletePackageImage,
} from "../../../store/slice/packageSlice";
import { getMenuByZone, getZones } from "../../../store/slice/zoneSlice";
import SingleSelectDropdown from "../../../common/SingleSelectDropdown";
import { notifyAlert } from "../../../utils/notificationService";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Image from "../../../common/Image";
import ItineraryEditor from "../../../common/ItineraryEditor";
import ImportantInfoEditor from "../../../common/ImportantInfoEditor";
import { getIcons } from "../../../store/slice/iconSlice";
import { getMenus } from "../../../store/slice/menuSlice";

const CreatePackage = ({ packageData, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { menuZones } = useSelector((state) => state.zone);
  const { icons } = useSelector((state) => state.icon);
  const { actionLoading, error, message } = useSelector(
    (state) => state.package,
  );
  const { menus } = useSelector(
    (state) => state.menu,
  );

  console.log(packageData);

  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formData, setFormData] = useState({
    menuId: "",
    zoneId: "",
    packageName: "",
    slug: "",
    destinations: "",
    days: "",
    nights: "",
    images: [],
    overview: {
      Description: "",
      icon: [],
    },
    tripHighlights: "",
    itinerary: [],
    importantInfo: [],
    isPopularDestinations: false,
    newArrivals: false,
    isTrending: false,
  });

  console.log(formData.menuId);


  useEffect(() => {
    dispatch(getMenus());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getZones());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getIcons());
  }, [dispatch]);

  useEffect(() => {
    if (packageData) {
      const { importantInfo } = packageData;
      setFormData({
        zoneId: packageData?.zoneId?._id || "",
        menuId: packageData?.zoneId?.menuId?._id || "",
        packageName: packageData?.packageName || "",
        destinations: packageData?.destinations || "",
        days: packageData?.days || "",
        nights: packageData?.nights || "",
        images: [],
        slug: packageData?.slug || "",
        overview: {
          Description: packageData?.overview?.Description || "",
          icon: packageData?.overview?.icon || [],
        },
        tripHighlights: packageData?.tripHighlights || "",
        itinerary: packageData?.itinerary || [],
        importantInfo: Array.isArray(importantInfo)
          ? importantInfo
          : typeof importantInfo === "string" && importantInfo.trim()
            ? [{ title: "", content: importantInfo }]
            : [],
        overview: {
          Description: packageData?.overview?.Description || "",
          icon: Array.isArray(packageData?.overview?.icon)
            ? packageData.overview.icon.map((i) => i._id)
            : [],
        },
        isPopularDestinations: packageData?.isPopularDestinations || false,
        newArrivals: packageData?.newArrivals || false,
        isTrending: packageData?.isTrending || false,
      });
      setExistingImages(packageData?.images || []);
    }
  }, [packageData]);


  useEffect(() => {
    if (packageData?.zoneId?.menuId?.slug) {
      dispatch(getMenuByZone(packageData.zoneId.menuId.slug));
    }
  }, [packageData, dispatch]);


  const toggleIcon = (iconId) => {
    setFormData((prev) => {
      const exists = prev.overview.icon.includes(iconId);

      return {
        ...prev,
        overview: {
          ...prev.overview,
          icon: exists
            ? prev.overview.icon.filter((id) => id !== iconId)
            : [...prev.overview.icon, iconId],
        },
      };
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "packageName") {
      const slug = value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "");

      setFormData({
        ...formData,
        packageName: value,
        slug,
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };

  const handleImages = (files) => {
    const fileArray = Array.from(files);
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...fileArray],
    }));
    const previews = fileArray.map((file) => URL.createObjectURL(file));
    setImagePreviews((prev) => [...prev, ...previews]);
  };

  const removeImage = (index) => {
    const updatedImages = [...formData.images];
    const updatedPreviews = [...imagePreviews];
    updatedImages.splice(index, 1);
    updatedPreviews.splice(index, 1);
    setFormData({ ...formData, images: updatedImages });
    setImagePreviews(updatedPreviews);
  };

  const removeExistingImage = (image) => {
    if (!packageData?._id) return;
    dispatch(
      deletePackageImage({
        packageId: packageData._id,
        image,
      }),
    );
    setExistingImages((prev) => prev.filter((img) => img !== image));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleImages(files);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (key === "overview") {
        payload.append("overview", JSON.stringify(value));
      } else if (key === "images") {
        value.forEach((img) => payload.append("images", img));
      } else if (key === "itinerary") {
        payload.append("itinerary", JSON.stringify(value));
      } else if (key === "importantInfo") {
        payload.append("importantInfo", JSON.stringify(value));
      } else {
        payload.append(key, value);
      }
    });

    if (packageData) {
      dispatch(updatePackage({ id: packageData._id, data: payload }));
    } else {
      dispatch(createPackage(payload));
    }
  };

  useEffect(() => {
    if (message) {
      notifyAlert({ title: "Success", message, type: "success" });
      dispatch(clearPackageMessage());
      onClose();
    }

    if (error) {
      notifyAlert({ title: "Error", message: error, type: "error" });
      dispatch(clearPackageError());
    }
  }, [message, error, dispatch, navigate]);

  return (
    <div className="m-6">
      <div className="p-6 max-w-7xl mx-auto bg-white rounded shadow ">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="lg:sticky lg:top-0 self-start space-y-6">
              <div>

                <h1
                  className="text-2xl font-bold mb-6 pb-4 cursor-pointer"
                  onClick={onClose}
                >
                  ← {packageData ? "Update Package" : "Create Package"}
                </h1>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Menu *
                  </label>
                  <SingleSelectDropdown
                    options={menus}
                    value={formData.menuId}
                    onChange={(value, item) => {
                      setFormData({
                        ...formData,
                        menuId: item?._id,
                        zoneId: "",
                      });

                      dispatch(getMenuByZone(item?.slug));
                    }}
                    placeholder="Select Menu"
                    labelKey="name"
                    valueKey="_id"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Zone *
                </label>
                <SingleSelectDropdown
                  options={menuZones}
                  value={formData.zoneId}
                  onChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      zoneId: value,
                    }))
                  }
                  placeholder="Select Zone"
                  labelKey="name"
                  valueKey="_id"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  packageName *
                </label>
                <input
                  name="packageName"
                  value={formData.packageName}
                  onChange={handleChange}
                  className=" py-2 border-gray-300 rounded-md border w-full outline-0 ps-2"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Destinations *
                </label>
                <input
                  name="destinations"
                  value={formData.destinations}
                  onChange={handleChange}
                  className=" py-2 border-gray-300 rounded-md border w-full outline-0 ps-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Days *
                  </label>
                  <input
                    type="number"
                    name="days"
                    value={formData.days}
                    onChange={handleChange}
                    className=" py-2 border-gray-300 rounded-md border w-full outline-0 ps-2"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Nights *
                  </label>
                  <input
                    type="number"
                    name="nights"
                    value={formData.nights}
                    onChange={handleChange}
                    className=" py-2 border-gray-300 rounded-md border w-full outline-0 ps-2"
                    required
                  />
                </div>
              </div>
              <div className="border border-gray-300 rounded-lg p-4 space-y-3 flex justify-between">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isPopularDestinations"
                    checked={formData.isPopularDestinations}
                    onChange={handleChange}
                  />
                  Popular Destination
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="newArrivals"
                    checked={formData.newArrivals}
                    onChange={handleChange}
                  />
                  New Arrival
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isTrending"
                    checked={formData.isTrending}
                    onChange={handleChange}
                  />
                  Trending
                </label>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Package Images
                </label>
                <label
                  onDragOver={handleDragOver}
                  onDragEnter={() => setIsDragging(true)}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-15
    flex flex-col items-center justify-center cursor-pointer
    transition
    ${isDragging ? "border-green-600 bg-green-50" : "border-gray-300"}
  `}
                >
                  <span className="text-sm text-gray-500">
                    Click or drag images here
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    (Multiple images allowed)
                  </span>

                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImages(e.target.files)}
                  />
                </label>
                {imagePreviews?.length > 0 && (
                  <div className="flex gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide ">
                    {imagePreviews?.map((img, index) => (
                      <div
                        key={index}
                        className="relative border border-gray-300 rounded-lg 
                   overflow-hidden w-[100px] h-[100px] shrink-0"
                      >
                        <img
                          src={img}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-black/60 text-white  cursor-pointer
                     rounded-full w-6 h-6 flex items-center justify-center text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {existingImages?.length > 0 && (
                  <div className="flex gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide">
                    {existingImages.map((img, index) => (
                      <div
                        key={index}
                        className="relative border border-gray-300 rounded-lg 
                   overflow-hidden w-[100px] h-[100px] shrink-0"
                      >
                        <Image
                          src={img}
                          alt="existing"
                          className="w-full h-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeExistingImage(img)}
                          className="absolute top-1 right-1 bg-black/60 text-white
                     rounded-full w-6 h-6 flex items-center justify-center text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Overview Icons
                </label>

                <div className="grid grid-cols-6 gap-4">
                  {icons?.map((icon) => {
                    const selected = formData.overview.icon.includes(icon._id);
                    return (
                      <div
                        key={icon._id}
                        onClick={() => toggleIcon(icon._id)}
                        className={`border rounded-lg p-2 cursor-pointer flex flex-col items-center justify-center
            ${selected ? "border-green-600 bg-green-50" : "border-gray-300"}
          `}
                      >
                        <Image
                          src={icon.iconPath}
                          alt={icon.name}
                          className="w-10 h-10"
                        />
                        <p className="text-xs mt-1 text-center">{icon.name}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Overview
                </label>
                <textarea
                  name="overview"
                  rows={3}
                  value={formData.overview.Description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      overview: {
                        ...formData.overview,
                        Description: e.target.value,
                      },
                    })
                  }
                  className="textarea border border-gray-300 rounded-lg p-4 space-y-3 w-full outline-0"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Trip Highlights
                </label>
                <CKEditor
                  key={packageData?._id || "new"}
                  editor={ClassicEditor}
                  data={formData.tripHighlights}
                  config={{
                    licenseKey: "GPL",
                    toolbar: [
                      "heading",
                      "|",
                      "bold",
                      "italic",
                      "underline",
                      "|",
                      "bulletedList",
                      "numberedList",
                      "|",
                      "link",
                      "|",
                      "undo",
                      "redo",
                    ],
                  }}
                  onChange={(e, editor) =>
                    setFormData({
                      ...formData,
                      tripHighlights: editor.getData(),
                    })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Itinerary
                </label>

                <ItineraryEditor
                  value={formData.itinerary}
                  onChange={(value) =>
                    setFormData({ ...formData, itinerary: value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">
                  Important Information
                </label>

                <ImportantInfoEditor
                  value={formData.importantInfo}
                  onChange={(importantInfo) =>
                    setFormData((previous) => ({ ...previous, importantInfo }))
                  }
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800"
            >
              {actionLoading ? "Please wait..." : "Save Package"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePackage;
