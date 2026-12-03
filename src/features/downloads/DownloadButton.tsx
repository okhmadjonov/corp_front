import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiCheckCircle, FiClock, FiDownload, FiXCircle } from "react-icons/fi";
import { Button } from "@/components/Button/Button";
import { useToast } from "@/components/Toast/toast";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { saveFile, useDownloadRequest, useRequestDownload } from "./useDownloadRequests";
import styles from "./DownloadButton.module.scss";

interface Props {
  patternId: number;
  /** fayl nomi uchun */
  slug: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Pattern faylini yuklab olish: avval admin'ga so'rov, ruxsat berilgach — yuklab olish.
 * Holatlar: so'rov yo'q -> kutilmoqda -> ruxsat berildi | rad etildi (qayta so'rash mumkin).
 */
export function DownloadButton({ patternId, slug, size = "lg" }: Props) {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { request, isLoading } = useDownloadRequest(patternId);
  const ask = useRequestDownload();
  const [savingId, setSavingId] = useState<number | null>(null);

  const send = () => {
    if (!user) {
      navigate("/login", { state: { from: location, reason: "download" } });
      return;
    }
    ask.mutate(patternId, {
      onSuccess: () => toast.success("So'rov yuborildi. Admin ruxsat bergach yuklab olasiz."),
      onError: (err) => toast.error(getErrorMessage(err)),
    });
  };

  const download = async (fileId: number, index: number, total: number) => {
    if (!request) return;
    setSavingId(fileId);
    try {
      await saveFile(request.id, fileId, total > 1 ? `${slug}-${index + 1}.pdf` : `${slug}.pdf`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Faylni yuklab bo'lmadi"));
    } finally {
      setSavingId(null);
    }
  };

  if (authLoading || (user && isLoading)) {
    return <Button variant="secondary" size={size} block loading disabled />;
  }

  if (request?.status === "approved") {
    const files = request.files;
    return (
      <div className={styles.box}>
        <p className={`${styles.note} ${styles.ok}`}>
          <FiCheckCircle aria-hidden="true" /> Admin ruxsat berdi — faylni istalgan vaqtda yuklab olasiz.
        </p>
        {files.map((f, i) => (
          <Button
            key={f.id}
            size={size}
            block
            icon={<FiDownload aria-hidden="true" />}
            loading={savingId === f.id}
            onClick={() => download(f.id, i, files.length)}
          >
            {files.length > 1 ? `Yuklab olish — ${i + 1}-fayl (PDF)` : "Yuklab olish (PDF)"}
          </Button>
        ))}
      </div>
    );
  }

  if (request?.status === "pending") {
    return (
      <div className={styles.box}>
        <Button variant="secondary" size={size} block disabled icon={<FiClock aria-hidden="true" />}>
          So'rov yuborilgan — javob kutilmoqda
        </Button>
        <p className={styles.note}>Admin ruxsat berishi bilan shu yerda "Yuklab olish" tugmasi chiqadi.</p>
      </div>
    );
  }

  return (
    <div className={styles.box}>
      {request?.status === "rejected" && (
        <p className={`${styles.note} ${styles.bad}`}>
          <FiXCircle aria-hidden="true" /> Oldingi so'rovingiz rad etildi.
        </p>
      )}
      <Button size={size} block icon={<FiDownload aria-hidden="true" />} loading={ask.isPending} onClick={send}>
        {request?.status === "rejected" ? "Qayta so'rov yuborish" : "Yuklab olishga so'rov yuborish"}
      </Button>
      <p className={styles.note}>Faylni yuklab olish uchun admin ruxsati kerak.</p>
    </div>
  );
}
