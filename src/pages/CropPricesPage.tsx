import CropPriceChart from "@/components/escalation/CropPriceChart";
import FloatingIcons from "@/components/animations/FloatingIcons";

export default function CropPricesPage() {
  return (
    <div className="min-h-screen bg-gradient-primary relative">
      <FloatingIcons />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="animate-slide-up">
          <h1 className="text-4xl font-bold text-center mb-8 text-white">
            Real-time Crop Price Analytics
          </h1>
          
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-floating p-6">
            <CropPriceChart />
          </div>
        </div>
      </div>
    </div>
  );
}
