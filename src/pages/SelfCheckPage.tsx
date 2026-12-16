import React, { useState, useRef } from 'react';
import { Camera, Upload, Trash2, ShieldCheck, BookOpen, X } from 'lucide-react';
import { PERSONALITY_EXPRESSION_TYPES, SELF_CHECK_STAGES } from '../data/selfCheckData';
import { ALL_EMOTIONS_FOR_QUIZ, EMOTION_META } from '../data/emotions';
import { useLearning } from '../store/LearningContext';
import { compressImageFile, estimateDataUrlBytes } from '../utils/imageCompress';
import type { EmotionId } from '../types/microexpression';

export const SelfCheckPage: React.FC = () => {
  const { state, saveSelfCheck, deleteSelfCheck } = useLearning();
  const [expectedEmotion, setExpectedEmotion] = useState<EmotionId>('neutral');
  const [selfFeeling, setSelfFeeling] = useState('');
  const [judgedEmotion, setJudgedEmotion] = useState<EmotionId | ''>('');
  const [notes, setNotes] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [compressingPhoto, setCompressingPhoto] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError('无法开启本地摄像头（可能未授权或无摄像头设备），可使用右侧“上传本地照片”替代。');
    }
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const targetAspect = 3 / 4;
    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;
    if (vw / vh > targetAspect) {
      sw = vh * targetAspect;
      sx = (vw - sw) / 2;
    } else {
      sh = vw / targetAspect;
      sy = (vh - sh) / 2;
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, 360, 480);
    setPreviewDataUrl(canvas.toDataURL('image/jpeg', 0.8));
    stopCamera();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCameraError('');
    setCompressingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 480,
        maxHeight: 640,
        quality: 0.8,
      });
      setPreviewDataUrl(compressedDataUrl);
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : '照片处理失败，请改用 JPEG / PNG 图片重试。',
      );
    } finally {
      setCompressingPhoto(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveSelfCheck({
      id: `sc-${Date.now()}`,
      createdAt: Date.now(),
      expectedEmotion,
      selfFeeling: selfFeeling.trim() || '已进入该情绪体验并完成面部控制',
      judgedEmotion: judgedEmotion || undefined,
      notes: notes.trim(),
      imageDataUrl: previewDataUrl || undefined,
    });
    setSelfFeeling('');
    setNotes('');
    setPreviewDataUrl('');
    setJudgedEmotion('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <Camera className="w-5 h-5 text-sky-600" />
              <span>《表情自检》工作台 &amp; 8 种个性表情诊断</span>
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              覆盖书本 P.209–226 全部内容与《附录 3》表情自拍记录表（P.252），检验你是否属于“浑然不觉/零表情/心面不一”等类型
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            <ShieldCheck className="w-4 h-4" />
            <span>100% 本地浏览器处理 · 照片不上传任何服务器</span>
          </div>
        </div>
      </div>

      {/* 8 Personality Expression Types */}
      <section className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-600" />
          <span>第 11 模块精讲：8 种极端个性表情类型</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERSONALITY_EXPRESSION_TYPES.map((t) => (
            <div key={t.id} className="rounded-xl border border-stone-200 p-3.5 bg-stone-50/70 space-y-1.5">
              <div className="font-bold text-xs text-stone-900">{t.name}</div>
              <p className="text-[11px] text-stone-600 leading-relaxed">{t.description}</p>
              <div className="text-[10px] text-amber-800 bg-amber-50 px-2 py-1 rounded">
                自知特征：{t.selfAwareness}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Stages */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SELF_CHECK_STAGES.map((st) => (
          <div key={st.stage} className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm space-y-2">
            <h3 className="text-xs font-bold text-stone-900">{st.stage}</h3>
            <ul className="space-y-1.5 text-[11px] text-stone-600 leading-relaxed">
              {st.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-amber-600">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Digitalized Appendix 3 Self-Check Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-stone-900">数字化《附录 3》表情自拍记录表</h3>

          {/* Camera / Upload Box */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {!cameraActive ? (
                <button
                  type="button"
                  onClick={startCamera}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-medium"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>开启本地摄像头拍照</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={captureSnapshot}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-stone-950 text-xs font-bold"
                  >
                    <span>定格抓拍</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs text-stone-700"
                  >
                    关闭摄像头
                  </button>
                </>
              )}

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 text-xs font-medium text-stone-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{compressingPhoto ? '压缩处理中...' : '上传本地照片'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={compressingPhoto}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-[11px] text-stone-400">
              本地上传照片会自动压缩至 ≤480×640 JPEG（约 20~50 KB），避免占用过多浏览器存储。
            </p>
            {cameraError && <p className="text-[11px] text-rose-600">{cameraError}</p>}

            {cameraActive && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-56 h-72 object-cover rounded-xl border border-stone-300 bg-black"
              />
            )}

            {previewDataUrl && !cameraActive && (
              <div className="inline-block space-y-1.5">
                <div className="relative inline-block">
                  <img
                    src={previewDataUrl}
                    alt="自检快照"
                    className="w-48 h-64 object-cover rounded-xl border border-stone-300"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewDataUrl('')}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/65 hover:bg-black/80 text-white"
                    aria-label="移除预览照片"
                    title="移除照片"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] text-stone-500">
                  已压缩优化 · 约 {Math.max(1, Math.round(estimateDataUrlBytes(previewDataUrl) / 1024))} KB
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800">预期情绪（常态 / 6 种基本情绪）</label>
            <select
              value={expectedEmotion}
              onChange={(e) => setExpectedEmotion(e.target.value as EmotionId)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50"
            >
              {ALL_EMOTIONS_FOR_QUIZ.map((emo) => (
                <option key={emo} value={emo}>
                  {EMOTION_META[emo].name} ({EMOTION_META[emo].english})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800">自我感觉（当时面部肌肉反馈与真实度）</label>
            <input
              type="text"
              value={selfFeeling}
              onChange={(e) => setSelfFeeling(e.target.value)}
              placeholder="例如：回忆起被冤枉的瞬间，觉得眉毛与下唇都很紧绷"
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800">第三方或自评对照结果（阶段 2）</label>
            <select
              value={judgedEmotion}
              onChange={(e) => setJudgedEmotion(e.target.value as EmotionId | '')}
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50"
            >
              <option value="">暂未评判 / 仅保存照片</option>
              {ALL_EMOTIONS_FOR_QUIZ.filter((e) => e !== 'neutral').map((emo) => (
                <option key={emo} value={emo}>
                  评判为：{EMOTION_META[emo].name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800">三区对照备注</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="对比全区蓝图后的发现..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold"
          >
            保存一条自检记录
          </button>
        </form>

        {/* Saved Entries Table */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">
              我的自检记录（{state.selfChecks.length} / 20 格推荐目标）
            </h3>
          </div>

          {state.selfChecks.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-400">
              暂无自检记录。可先不照镜子拍摄 1 张常态 + 6 种基本情绪，再与标准蓝图对照。
            </div>
          ) : (
            <div className="space-y-3">
              {state.selfChecks.map((entry) => (
                <div
                  key={entry.id}
                  className="border border-stone-200 rounded-xl p-3 flex items-start justify-between gap-3 bg-stone-50/50"
                >
                  <div className="flex items-start gap-3">
                    {entry.imageDataUrl && (
                      <img
                        src={entry.imageDataUrl}
                        alt={entry.expectedEmotion}
                        className="w-16 h-20 object-cover rounded-lg border border-stone-300 shrink-0"
                      />
                    )}
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full border font-bold ${EMOTION_META[entry.expectedEmotion].badgeClass}`}>
                          预期：{EMOTION_META[entry.expectedEmotion].name}
                        </span>
                        {entry.judgedEmotion && (
                          <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-800 font-medium">
                            评判：{EMOTION_META[entry.judgedEmotion].name}
                          </span>
                        )}
                      </div>
                      <div className="text-stone-700">
                        <strong>自我感觉：</strong>
                        {entry.selfFeeling}
                      </div>
                      {entry.notes && <div className="text-stone-500">{entry.notes}</div>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSelfCheck(entry.id)}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                    title="删除记录"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
