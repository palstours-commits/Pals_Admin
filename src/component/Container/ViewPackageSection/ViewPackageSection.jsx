import { useEffect } from "react";
import DOMPurify from "dompurify";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { getPackageById } from "../../../store/slice/packageSlice";
import Image from "../../../common/Image";
import { ArrowLeft } from "lucide-react";

const ViewPackageSection = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  const { singlePackage, loading } = useSelector((state) => state.package);

  useEffect(() => {
    if (id) {
      dispatch(getPackageById(id));
    }
  }, [dispatch, id]);

  if (loading || !singlePackage) {
    return (
      <div className="px-6 py-10 text-center text-gray-500">
        Loading package details...
      </div>
    );
  }

  const { importantInfo, tripHighlights } = singlePackage;
  const importantInfoSections = (
    Array.isArray(importantInfo) ? importantInfo : [{ content: importantInfo }]
  ).filter(
    (section) => typeof section?.content === "string" && section.content.trim(),
  );

  return (
    <div className="px-20 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-lg font-semibold text-gray-600 hover:text-red-500 transition cursor-pointer"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <div className="relative max-h-[360px] overflow-hidden rounded-xl">
        <Image
          src={singlePackage.images[0]}
          alt={singlePackage.packageName}
          className="w-full h-[360px] object-cover"
        />
      </div>
      <h3 className="text-gray-600 text-4xl font-semibold">
        {singlePackage?.zoneId?.name}
      </h3>
      <h2 className="text-2xl font-bold">{singlePackage.packageName}</h2>
      <p className="text-gray-500">
        {singlePackage.days} Days / {singlePackage.nights} Nights
      </p>
      <div>
        <h4 className="text-xl font-semibold mb-2">Overview</h4>
        <p className="text-gray-600 whitespace-pre-line">
          {singlePackage.overview?.Description}
        </p>
      </div>
      <ul className="list-disc pl-6 space-y-2 text-gray-600">
        {typeof tripHighlights === "string" &&
          tripHighlights.match(/<li>(.*?)<\/li>/g)?.map((li, index) => (
            <li
              key={index}
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(li.replace(/<\/?li>/g, "")),
              }}
            />
          ))}
      </ul>

      {importantInfoSections.length > 0 && (
        <section>
          <h4 className="text-xl font-semibold mb-3">Important Information</h4>
          <div className="space-y-4 text-gray-600">
            {importantInfoSections.map(({ _id, title, content }, index) => (
              <div key={_id ?? index}>
                {typeof title === "string" && title.trim() && (
                  <h5 className="font-semibold mb-2">{title}</h5>
                )}
                <div
                  className="space-y-2 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(content, {
                      USE_PROFILES: { html: true },
                      FORBID_TAGS: ["style"],
                      FORBID_ATTR: ["style"],
                    }),
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ViewPackageSection;
