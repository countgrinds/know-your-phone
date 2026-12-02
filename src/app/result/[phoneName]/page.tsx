
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getIPRatingDescription,
  getPerformanceGrade,
  getDisplayGrade,
  getBatteryGrade,
  getSelfieCameraGrade,
  getLargerSensorSize,
  getCameraSetupGrade,
  getMainCameraGrade,
  getSecondaryCameraGrade
} from "@/lib/grading";

interface Phone {
  phone_name: string;
  brand: string;
  launch_year: number;
  ip_rating: string;
  cpu_name: string;
  cpu_launch_year: number;
  display_type: string;
  display_ppi: number;
  manufacturer_type: string;
  battery_capacity_mah: number;
  selfie_camera_af: string;
  main_sensor_size: string;
  ultrawide_sensor_size: string;
  telephoto_sensor_size: string;
  telephoto2_sensor_size: string | null;
}

function SpecificationCard({
  title,
  value,
  description,
  style,
}: {
  title: string;
  value: string;
  description: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className="rounded-xl border border-gray-200 p-6 bg-cover bg-center bg-no-repeat"
      style={style}
    >
      <h2 className="text-white font-bold text-[30px] text-sm mb-3">{title}</h2>
      <p className="text-2xl font-bold text-[#FFBF00]">{value}</p>
      <p className="text-white font-bold text-sm mt-2">{description}</p>
    </div>
  );
}

function ResultPageContent() {
  const params = useParams<{ phoneName: string }>();
  const router = useRouter();

  const [phone, setPhone] = useState<Phone | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPhone() {
      try {
        const response = await fetch("/api/phones");

        if (!response.ok) {
          throw new Error("Could not load phone data.");
        }

        const phones: Phone[] = await response.json();

        const phoneName = decodeURIComponent(params.phoneName);

        const match = phones.find(
          (item) =>
            item.phone_name?.toLowerCase() === phoneName.toLowerCase()
        );

        if (match) {
          setPhone(match);
        } else {
          setError("Phone not found.");
        }
      } catch {
        setError("Something went wrong while loading phone data.");
      } finally {
        setLoading(false);
      }
    }

    loadPhone();
  }, [params.phoneName]);

  if (loading) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center text-text-gray-900">
        Loading phone details...
      </main>
    );
  }

  if (error || !phone) {
    return (
      <main className="min-h-screen bg-white flex flex-col items-center justify-center text-text-gray-900 gap-5">
        <h1 className="text-2xl font-bold">{error || "Phone not found."}</h1>
        <button
          onClick={() => router.push("/")}
          className="bg-blue-600 px-5 py-3 rounded-lg"
        >
          Back to Search
        </button>
      </main>
    );
  }

  const cameraTypes = [
    phone.main_sensor_size && "Main",
    phone.ultrawide_sensor_size && "Ultrawide",
    phone.telephoto_sensor_size && "Telephoto",
  ].filter(Boolean);

  return (
    <main className="min-h-screen bg-white text-gray-900 flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-20 bg-gray-100 border-r border-gray-200 flex flex-col items-center py-7 gap-8 z-50">
        <button
          onClick={() => router.push("/")}
          title="Home"
          className="flex items-center justify-center"
        >
          <img
            src="/icon.png"
            alt="PHONEGRADE"
            width={50}
            height={50}
          />
        </button>

        <button
          onClick={() => router.back()}
          title="Go back"
          className="flex items-center justify-center"
        >
          <img
            src="/back-button.png"
            alt="Back"
            width={28}
            height={28}
          />
        </button>
      </aside>

      {/* Main Content */}
      <section className="ml-20 flex-1 p-6 md:p-10">
        {/* Phone Header */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
          <div>
            <p className="text-gray-500 text-sm mb-2">{phone.brand}</p>
            <h1 className="text-3xl md:text-4xl font-bold">
              {phone.phone_name}
            </h1>
          </div>

          <div className="text-right">
            <p className="text-gray-500 text-sm">Launch Year</p>
            <p className="text-2xl font-semibold">{phone.launch_year || "—"}</p>
          </div>
        </div>

        {/* Main Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
          <SpecificationCard
            title="IP Rating"
            value={phone.ip_rating || "Not Available"}
            description={getIPRatingDescription(phone.ip_rating)}
              style={{
                backgroundImage: "url('/ip-rating.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
          />

          <SpecificationCard
            title="Performance"
            value={getPerformanceGrade(phone.cpu_name)}
            description={phone.cpu_name || "Processor not available"}
            style={{
                backgroundImage: "url('/performance.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
          />

          <SpecificationCard
            title="Display"
            value={getDisplayGrade(phone.display_type, phone.display_ppi)}
            description={`${phone.display_type || "Display type not available"} • ${
            phone.display_ppi ? `${phone.display_ppi} PPI` : "PPI not available"
            }`}
            style={{
                backgroundImage: "url('/display.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
          />

          <SpecificationCard
            title="Battery"
            value={getBatteryGrade(
              phone.manufacturer_type,
              phone.battery_capacity_mah
            )}
            description={
              phone.battery_capacity_mah
              ? `${phone.battery_capacity_mah} mAh`
              : "Capacity not available"
            }
            style={{
                backgroundImage: "url('/battery.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-5">
          {/* Camera Setup and Quality */}
          <div
            className="rounded-xl border border-gray-200 p-5 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('/camera.jpg')",
            }}
          >
            {/* Camera Setup */}
            <div className="mb-6">
              <h3 className="text-[30px] text-white text-sm mb-3 font-bold">Camera Setup</h3>
              <p className="text-[20px] text-[#FFD700] text-lg font-semibold" style={{ WebkitTextStroke: "0px white" }}>
                {getCameraSetupGrade(
                  phone.main_sensor_size,
                  phone.ultrawide_sensor_size,
                  phone.telephoto_sensor_size,
                  phone.telephoto2_sensor_size
                )}
              </p>
            </div>

            {/* Camera Quality */}
            <div>
              <h3 className="font-bold text-[30px] text-white text-sm mb-4">Camera Quality</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Main */}
                <div className="bg-transparent rounded-lg p-4">
                  <p className="font-bold text-[20px] text-white text-sm mb-2">Main</p>
                  <p className="text-white font-semibold">
                    {phone.main_sensor_size || "N/A"}
                  </p>
                  <p className="text-[20px] font-bold text-[#FFBF00] text-sm mt-2">
                    {getMainCameraGrade(phone.main_sensor_size)}
                  </p>
                </div>

                {/* Ultrawide */}
                <div className="bg-transparent rounded-lg p-4">
                  <p className="font-bold text-[20px] text-white text-sm mb-2">Ultrawide</p>
                  <p className="text-white font-semibold">
                    {phone.ultrawide_sensor_size || "N/A"}
                  </p>
                  <p className="text-[20px] font-bold text-[#FFBF00] text-sm mt-2">
                    {getSecondaryCameraGrade(phone.ultrawide_sensor_size)}
                  </p>
                </div>

                {/* Telephoto */}
                <div className="bg-transparent rounded-lg p-4">
                  <p className="font-bold text-[20px] text-white text-sm mb-2">Telephoto</p>
                  <p className="text-white font-semibold">
                    {getLargerSensorSize(
                      phone.telephoto_sensor_size,
                      phone.telephoto2_sensor_size
                    )}
                  </p>
                  <p className="text-[20px] font-bold text-[#FFBF00] text-sm mt-2">
                    {getSecondaryCameraGrade(
                      getLargerSensorSize(
                        phone.telephoto_sensor_size,
                        phone.telephoto2_sensor_size
                      ) === "Not Available"
                        ? null
                        : getLargerSensorSize(
                            phone.telephoto_sensor_size,
                            phone.telephoto2_sensor_size
                          )
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Selfie Camera */}
          <div
  className="rounded-xl border border-gray-200 p-5 bg-cover bg-center bg-no-repeat"
  style={{
    backgroundImage: "url('/selfie-camera.jpg')",
  }}
>
            <h3 className="text-white font-bold text-[30px] text-sm mb-4">
              Selfie Camera
            </h3>

            <p className="text-2xl font-bold">
              {getSelfieCameraGrade(phone.selfie_camera_af)}
            </p>

            <p className="text-white font-bold text-sm mt-2">
              {phone.selfie_camera_af === "Yes"
                ? "Autofocus available"
                : phone.selfie_camera_af === "No"
                  ? "Autofocus not available"
                  : "AF information not available"}
            </p>
          </div>
        </div>

        <div className="mt-8 flex w-full items-center justify-between pb-4">
          <p className="text-gray-600 text-xs">
            Note: Based on the specifications only. May not reflect the real life performance.
          </p>

          <p className="text-xs text-gray-500">
            v1.0.0
          </p>
        </div>
      </section>
    </main>
  );
}

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white flex items-center justify-center text-gray-900">
          Loading results...
        </main>
      }
    >
      <ResultPageContent />
    </Suspense>
  );
}