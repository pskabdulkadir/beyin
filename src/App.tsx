/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { UserNode, PointsLogEntry, PayoutHistoryEntry } from "./types";
import MlmTreeVisualizer from "./components/MlmTreeVisualizer";
import ApiPlayground from "./components/ApiPlayground";
import DatabaseLedger from "./components/DatabaseLedger";
import SdkDocumentation from "./components/SdkDocumentation";
import SaaSManagementPortal from "./components/SaaSManagementPortal";
import { 
  Network, 
  GitBranch, 
  Play, 
  BookOpen, 
  Terminal, 
  Database,
  ArrowRight,
  RefreshCw,
  TrendingUp,
  Cpu,
  Key,
  Layers,
  HelpCircle,
  ShieldAlert
} from "lucide-react";

type ActiveModule = "workspace" | "database" | "sdk" | "saas_portal";

export default function App() {
  const [users, setUsers] = useState<UserNode[]>([]);
  const [pointsLog, setPointsLog] = useState<PointsLogEntry[]>([]);
  const [payouts, setPayouts] = useState<PayoutHistoryEntry[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserNode | null>(null);
  
  const [activeModule, setActiveModule] = useState<ActiveModule>("workspace");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [payoutCount, setPayoutCount] = useState(0);

  const fetchDatabase = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const [usersRes, pointsRes, payoutsRes] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/points-log"),
        fetch("/api/payouts")
      ]);

      if (usersRes.ok && pointsRes.ok && payoutsRes.ok) {
        const usersData = await usersRes.json();
        const pointsData = await pointsRes.json();
        const payoutsData = await payoutsRes.json();

        setUsers(usersData);
        setPointsLog(pointsData);
        setPayouts(payoutsData);
        setPayoutCount(payoutsData.length);

        // Keep selected user reference fresh
        if (selectedUser) {
          const freshUser = usersData.find((u: UserNode) => u.id === selectedUser.id);
          if (freshUser) setSelectedUser(freshUser);
        } else if (usersData.length > 0) {
          setSelectedUser(usersData[0]);
        }
      }
    } catch (error) {
      console.error("Failed to load MLM database state:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDatabase();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center space-y-4 text-center max-w-sm">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 flex items-center justify-center animate-pulse">
              <Network className="w-6 h-6 text-indigo-600 animate-spin" />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">Modüler MLM Hak Ediş Motoru Başlatılıyor</h3>
            <p className="text-xs text-slate-400 mt-1">Ağaç kayıt defterleri, strateji deseni fabrikaları ve bellek defterleri yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate high-level stats
  const totalVolumeUSD = pointsLog.reduce((acc, curr) => acc + curr.amount, 0);
  const totalPayoutUSD = payouts.reduce((acc, curr) => acc + curr.amount, 0);
  const totalAffiliates = users.length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900" id="app-root">
      {/* Top Main Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/10">
                <Network className="w-5.5 h-5.5 text-white" />
              </div>
              <div>
                <span className="font-bold text-slate-800 text-md font-display flex items-center gap-1.5 leading-none">
                  Modüler MLM Hak Ediş Motoru
                  <span className="px-1.5 py-0.5 text-[9px] font-bold font-mono tracking-wide text-emerald-700 bg-emerald-50 rounded-md border border-emerald-100">
                    SaaS ALTYAPISI
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Durumsuz "Kara Kutu" API Spesifikasyon Paketi
                </span>
              </div>
            </div>

            {/* Quick Status / Refresh */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-lg text-[10px] font-mono text-slate-600 border border-slate-200">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                API Anahtarı Güvenliği Aktif
              </div>

              <button
                onClick={() => fetchDatabase(true)}
                disabled={isRefreshing}
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                title="Defter Veritabanını Yenile"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Concept Architecture Hero Banner */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="architecture-banner">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-xl font-bold text-slate-900 font-display flex items-center gap-1.5">
              <Cpu className="w-5.5 h-5.5 text-indigo-600" />
              Sistem Mimarisi Prototipi
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bu etkileşimli arayüz, durumsuz bir kara kutu mikro hizmeti olarak çalışacak şekilde tasarlanmış bir <strong>Strateji Deseni MLM Hak Ediş Motorunu</strong> göstermektedir. Harici bir e-ticaret platformu satış kaydettiğinde, özel veri paketleriyle güvenli REST API'sini çağırır. Motor, ağaç hiyerarşisinde gezinmeyi yönetir ve float-güvenli Big.js doğruluğu ile bonusları hesaplar.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                Strateji Deseni
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                Durumsuz API
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                PostgreSQL Şema Simülasyonu
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100">
                Float-Güvenli Hassasiyet
              </span>
            </div>
          </div>

          {/* High-Level Server-side Ledger Stats Card */}
          <div className="grid grid-cols-3 gap-4 bg-slate-50 border border-slate-100 p-4 rounded-xl w-full md:w-auto md:min-w-[340px]">
            <div>
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Toplam Satış</span>
              <span className="text-sm font-bold text-slate-800 font-mono mt-0.5 block">${totalVolumeUSD.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Komisyonlar</span>
              <span className="text-sm font-bold text-indigo-600 font-mono mt-0.5 block">${totalPayoutUSD.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Üye Düğümleri</span>
              <span className="text-sm font-bold text-slate-800 font-mono mt-0.5 block">{totalAffiliates} Düğüm</span>
            </div>
          </div>
        </section>

        {/* Dynamic Navigation Module Selector */}
        <nav className="flex flex-wrap gap-1.5 bg-slate-200/50 p-1.5 rounded-xl self-start w-fit">
          <button
            onClick={() => setActiveModule("workspace")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeModule === "workspace"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="nav-workspace"
          >
            <GitBranch className="w-4 h-4 text-indigo-600" />
            Hak Ediş Oluşturucu ve Ağaç
          </button>

          <button
            onClick={() => setActiveModule("database")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeModule === "database"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="nav-database"
          >
            <Database className="w-4 h-4 text-indigo-600" />
            Veritabanı Defter Müfettişi
          </button>

          <button
            onClick={() => setActiveModule("sdk")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeModule === "sdk"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="nav-sdk"
          >
            <BookOpen className="w-4 h-4 text-indigo-600" />
            Geliştirici SDK Merkezi
          </button>

          <button
            onClick={() => setActiveModule("saas_portal")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeModule === "saas_portal"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
            id="nav-saas-portal"
          >
            <Key className="w-4 h-4 text-indigo-600" />
            SaaS API & SLA Yönetimi
          </button>
        </nav>

        {/* Modules Switcher */}
        <section className="flex-1">
          {activeModule === "workspace" && (
            <div className="space-y-6 animate-fade-in">
              {/* Split screen: Interactive Map Visualizer and API Console Playground */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="h-full">
                  <MlmTreeVisualizer
                    users={users}
                    selectedUser={selectedUser}
                    onSelectUser={(u) => setSelectedUser(u)}
                    onRefresh={() => fetchDatabase(true)}
                  />
                </div>
                
                <div className="h-full">
                  <ApiPlayground
                    selectedUser={selectedUser}
                    users={users}
                    onCalculationSuccess={() => fetchDatabase(true)}
                  />
                </div>
              </div>

              {/* Quick Guide to test strategies */}
              <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 flex gap-4 text-xs text-amber-800">
                <HelpCircle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
                <div className="space-y-1">
                  <strong className="font-semibold text-amber-900 block">Hesaplama stratejileri nasıl test edilir:</strong>
                  <ul className="space-y-1.5 list-decimal list-inside text-amber-800/95 font-medium">
                    <li>Soldaki görselleştirici ağaç şemasında bir kullanıcı seçin (örn. <strong>Alice Vance</strong> veya <strong>Charlie Brown</strong>).</li>
                    <li>Oyun alanı panelinde <strong>MLM Strateji Modelini</strong> değiştirin (örn. dikey sponsor doğrudan komisyonlarını izlemek için <strong>Tek Seviyeli [Unilevel]</strong>, veya sol/sağ kol eşleştirme birikimini izlemek için <strong>İkili [Binary]</strong> seçin).</li>
                    <li><strong>EXECUTE SECURE TRANSACTION</strong> butonuna tıklayın. API işlem konsolu, gerçek zamanlı olarak hesaplanan hak ediş dağıtımları JSON çıktısını ve defter dökümlerini anında yazdıracaktır!</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeModule === "database" && (
            <div className="animate-fade-in">
              <DatabaseLedger
                users={users}
                pointsLog={pointsLog}
                payouts={payouts}
                onReset={() => fetchDatabase(true)}
              />
            </div>
          )}

          {activeModule === "sdk" && (
            <div className="animate-fade-in">
              <SdkDocumentation />
            </div>
          )}

          {activeModule === "saas_portal" && (
            <div className="animate-fade-in">
              <SaaSManagementPortal users={users} />
            </div>
          )}
        </section>

      </main>

      {/* Footer System Spec Info */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-slate-400 text-[11px] font-mono leading-relaxed">
            SİSTEM MOTORU ÖZELLİKLERİ · MODÜL: DECOUPLED_BLACKBOX_CALC · SÜRÜM: 1.0.4-LTS
          </div>
          <div className="text-slate-400 text-[11px] font-medium">
            Yazılımcılara sunum yapan ürün yöneticileri için tasarlanmıştır. Sorumlulukların temiz ayrımı ile geliştirilmiştir.
          </div>
        </div>
      </footer>
    </div>
  );
}
