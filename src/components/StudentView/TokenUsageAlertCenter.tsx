import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellRing,
  Coins,
  Cpu,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TokenAlertDisplayMode } from '../../types';
import { formatCompactTokens } from '../../utils/tokenPricing';

interface TokenUsageAlertProps {
  onOpenSettings: () => void;
  onOpenSubscription: () => void;
}

export const TokenThresholdWarningBanner: React.FC<TokenUsageAlertProps> = ({
  onOpenSettings,
  onOpenSubscription,
}) => {
  const {
    tokenNotificationConfig,
    tokenThresholdWarning,
    dismissTokenThresholdBanner,
  } = useApp();

  const shouldShow =
    tokenNotificationConfig.enabled &&
    tokenThresholdWarning.active &&
    !tokenThresholdWarning.bannerDismissed &&
    (tokenNotificationConfig.warningDisplayMode === 'banner' ||
      tokenNotificationConfig.warningDisplayMode === 'both');

  if (!shouldShow) return null;

  const isCritical = tokenThresholdWarning.currentPct >= 95;
  const remaining = Math.max(
    0,
    tokenThresholdWarning.monthlyQuota - tokenThresholdWarning.tokensUsed
  );

  return (
    <div
      role="alert"
      className={`rounded-2xl p-4 border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs transition-colors ${
        isCritical
          ? 'bg-rose-50 dark:bg-rose-950/45 border-rose-300 dark:border-rose-800/80 text-rose-900 dark:text-rose-100'
          : 'bg-amber-50 dark:bg-amber-950/45 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isCritical
              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sm">
              AI Token Allocation Warning: {tokenThresholdWarning.currentPct}% Used
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                isCritical
                  ? 'bg-rose-100 dark:bg-rose-900/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                  : 'bg-amber-100 dark:bg-amber-900/60 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
              }`}
            >
              Threshold: {tokenThresholdWarning.thresholdPct}%
            </span>
          </div>
          <p className="text-[11px] opacity-90">
            You have consumed{' '}
            <strong>{formatCompactTokens(tokenThresholdWarning.tokensUsed)}</strong> of{' '}
            <strong>{formatCompactTokens(tokenThresholdWarning.monthlyQuota)}</strong> monthly AI
            tokens ({formatCompactTokens(remaining)} remaining
            {tokenThresholdWarning.addonCreditsRemaining > 0
              ? ` + ${formatCompactTokens(tokenThresholdWarning.addonCreditsRemaining)} add-on credits`
              : ''}
            ).
          </p>
          <div className="w-full max-w-md h-1.5 rounded-full bg-black/10 dark:bg-white/15 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isCritical ? 'bg-rose-500' : 'bg-amber-500'
              }`}
              style={{ width: `${tokenThresholdWarning.currentPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Alert Settings</span>
        </button>
        <button
          type="button"
          onClick={onOpenSubscription}
          className="px-3.5 py-1.5 rounded-xl bg-[#00A896] hover:bg-[#009282] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Coins className="w-3.5 h-3.5" />
          <span>Upgrade / Top Up</span>
        </button>
        <button
          type="button"
          onClick={dismissTokenThresholdBanner}
          aria-label="Dismiss token usage warning banner"
          className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const TokenThresholdWarningModal: React.FC<TokenUsageAlertProps> = ({
  onOpenSettings,
  onOpenSubscription,
}) => {
  const {
    tokenNotificationConfig,
    updateTokenNotificationConfig,
    tokenThresholdWarning,
    dismissTokenThresholdModal,
  } = useApp();

  const shouldShow =
    tokenNotificationConfig.enabled &&
    tokenThresholdWarning.active &&
    !tokenThresholdWarning.modalDismissed &&
    (tokenNotificationConfig.warningDisplayMode === 'modal' ||
      tokenNotificationConfig.warningDisplayMode === 'both');

  if (!shouldShow) return null;

  const isCritical = tokenThresholdWarning.currentPct >= 95;
  const remaining = Math.max(
    0,
    tokenThresholdWarning.monthlyQuota - tokenThresholdWarning.tokensUsed
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="token-threshold-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0E1A2D] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                isCritical
                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span
                className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${
                  isCritical
                    ? 'bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300'
                }`}
              >
                {tokenThresholdWarning.thresholdPct}% Monthly Limit Alert
              </span>
              <h3
                id="token-threshold-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-white leading-snug"
              >
                {tokenThresholdWarning.currentPct}% of Monthly AI Tokens Used
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissTokenThresholdModal}
            aria-label="Close token warning modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">Monthly Consumption</span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              {tokenThresholdWarning.tokensUsed.toLocaleString()} /{' '}
              {tokenThresholdWarning.monthlyQuota.toLocaleString()}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isCritical ? 'bg-rose-500' : 'bg-amber-500'
              }`}
              style={{ width: `${tokenThresholdWarning.currentPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Remaining Monthly: {formatCompactTokens(remaining)}</span>
            <span>
              Add-on Wallet: {formatCompactTokens(tokenThresholdWarning.addonCreditsRemaining)}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Preferred Warning Style
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(['banner', 'modal', 'both'] as TokenAlertDisplayMode[]).map((mode) => {
              const active = tokenNotificationConfig.warningDisplayMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateTokenNotificationConfig({ warningDisplayMode: mode })}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border capitalize transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00A896]/15 border-[#00A896] text-[#00A896]'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode === 'both' ? 'Banner & Modal' : mode}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              dismissTokenThresholdModal();
              onOpenSettings();
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Configure Threshold</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={dismissTokenThresholdModal}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Got It
            </button>
            <button
              type="button"
              onClick={() => {
                dismissTokenThresholdModal();
                onOpenSubscription();
              }}
              className="px-4 py-2 rounded-xl bg-[#00A896] hover:bg-[#009282] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <span>Add Credits</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TokenMilestonePopupWindow: React.FC<TokenUsageAlertProps> = ({
  onOpenSettings,
  onOpenSubscription,
}) => {
  const {
    tokenNotificationConfig,
    activeTokenMilestonePopup,
    tokenMilestoneQueueCount,
    dismissTokenMilestonePopup,
  } = useApp();

  if (!tokenNotificationConfig.enabled || !activeTokenMilestonePopup) {
    return null;
  }

  const alert = activeTokenMilestonePopup;
  const isWarning = alert.isThresholdWarning || alert.milestonePct >= 80;
  const remaining = Math.max(0, alert.monthlyQuota - alert.tokensUsed);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 sm:right-6 z-[60] w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-white dark:bg-[#0E1A2D] border-2 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-3 duration-200 border-[#00A896]/60 dark:border-[#00A896]/50"
    >
      <div
        className={`px-4 py-2.5 flex items-center justify-between text-white ${
          isWarning
            ? 'bg-gradient-to-r from-amber-600 to-rose-600'
            : 'bg-gradient-to-r from-[#0B1E38] to-[#00A896]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <BellRing className="w-4 h-4 shrink-0 animate-pulse" />
          <span className="text-xs font-semibold tracking-wide truncate">
            LLM Agent Usage Milestone: {alert.milestonePct}%
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {tokenMilestoneQueueCount > 1 && (
            <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-medium">
              +{tokenMilestoneQueueCount - 1} more
            </span>
          )}
          <button
            type="button"
            onClick={dismissTokenMilestonePopup}
            aria-label="Close milestone alert popup"
            className="p-1 rounded-lg hover:bg-white/15 text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3 text-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-sm">
              {alert.currentPct}% of Monthly LLM Allocation Used
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Triggered via <span className="font-medium text-[#00A896]">{alert.surface}</span> •{' '}
              {alert.timestamp}
            </p>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums shrink-0 ${
              isWarning
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                : 'bg-teal-50 dark:bg-teal-950/60 text-[#00A896]'
            }`}
          >
            {alert.milestonePct}% Step
          </span>
        </div>

        {/* 10% Segmented Milestone Gauge */}
        <div className="space-y-1">
          <div className="grid grid-cols-10 gap-1">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((tick) => {
              const filled = alert.currentPct >= tick;
              const warnTick = tick >= tokenNotificationConfig.warningThresholdPct;
              return (
                <div
                  key={tick}
                  title={`${tick}%`}
                  className={`h-2 rounded-sm transition-colors ${
                    filled
                      ? warnTick
                        ? 'bg-amber-500'
                        : 'bg-[#00A896]'
                      : 'bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Used: {formatCompactTokens(alert.tokensUsed)} / {formatCompactTokens(alert.monthlyQuota)}
            </span>
            <span>Left: {formatCompactTokens(remaining)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              dismissTokenMilestonePopup();
              onOpenSettings();
            }}
            className="text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#00A896] inline-flex items-center gap-1 cursor-pointer"
          >
            <Sliders className="w-3 h-3" />
            <span>Alert Settings</span>
          </button>

          <div className="flex items-center gap-2">
            {isWarning && (
              <button
                type="button"
                onClick={() => {
                  dismissTokenMilestonePopup();
                  onOpenSubscription();
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                Top Up
              </button>
            )}
            <button
              type="button"
              onClick={dismissTokenMilestonePopup}
              className="px-3 py-1 rounded-lg bg-[#0B1E38] dark:bg-slate-800 hover:bg-[#132c4f] text-white text-[11px] font-medium cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TokenNotificationSettingsCard: React.FC = () => {
  const {
    tokenNotificationConfig,
    updateTokenNotificationConfig,
    currentStudentAiQuota,
    triggerTokenAlertPreview,
    resetTokenAlertWatermarks,
  } = useApp();

  const currentPct = Math.min(
    100,
    Math.round(
      (currentStudentAiQuota.monthlyTokensUsed / Math.max(1, currentStudentAiQuota.monthlyQuota)) *
        100
    )
  );

  return (
    <div className="bg-white dark:bg-[#0E1A2D] rounded-2xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800/80 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00A896]/15 text-[#00A896] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-light text-base text-slate-900 dark:text-white">
              LLM Agent Usage &amp; Token Quota Notifications
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure your monthly allocation warning banner/modal threshold and automatic 10%
              on-screen usage popups.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            updateTokenNotificationConfig({ enabled: !tokenNotificationConfig.enabled })
          }
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer shrink-0 ${
            tokenNotificationConfig.enabled
              ? 'bg-[#00A896]/15 border-[#00A896] text-[#00A896]'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
          }`}
        >
          {tokenNotificationConfig.enabled ? 'Alerts Enabled' : 'Alerts Paused'}
        </button>
      </div>

      {/* Live Monthly Usage Summary */}
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#00A896]" />
            Current Monthly AI Usage
          </span>
          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
            {currentPct}% ({formatCompactTokens(currentStudentAiQuota.monthlyTokensUsed)} /{' '}
            {formatCompactTokens(currentStudentAiQuota.monthlyQuota)})
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              currentPct >= tokenNotificationConfig.warningThresholdPct
                ? 'bg-amber-500'
                : 'bg-[#00A896]'
            }`}
            style={{ width: `${currentPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        {/* Threshold Warning Config */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800 dark:text-white">
              Monthly Threshold Warning
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold tabular-nums">
              {tokenNotificationConfig.warningThresholdPct}%
            </span>
          </div>

          <input
            type="range"
            min={50}
            max={95}
            step={5}
            disabled={!tokenNotificationConfig.enabled}
            value={tokenNotificationConfig.warningThresholdPct}
            onChange={(e) =>
              updateTokenNotificationConfig({ warningThresholdPct: Number(e.target.value) })
            }
            className="w-full accent-[#00A896] cursor-pointer"
          />

          <div className="flex flex-wrap gap-1.5">
            {[70, 75, 80, 85, 90].map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={!tokenNotificationConfig.enabled}
                onClick={() => updateTokenNotificationConfig({ warningThresholdPct: preset })}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                  tokenNotificationConfig.warningThresholdPct === preset
                    ? 'bg-[#00A896] text-white border-[#00A896]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
              Warning Display Mode
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['banner', 'modal', 'both'] as TokenAlertDisplayMode[]).map((mode) => {
                const active = tokenNotificationConfig.warningDisplayMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    disabled={!tokenNotificationConfig.enabled}
                    onClick={() => updateTokenNotificationConfig({ warningDisplayMode: mode })}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border capitalize cursor-pointer ${
                      active
                        ? 'bg-[#00A896]/15 border-[#00A896] text-[#00A896]'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {mode === 'both' ? 'Banner & Modal' : mode}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Every 10% LLM Popup Window Config */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-semibold text-slate-800 dark:text-white block">
                On-Screen Step Milestone Popups
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Popup window alert for every {tokenNotificationConfig.milestoneStepPct}% of LLM
                agent usage
              </span>
            </div>
            <button
              type="button"
              disabled={!tokenNotificationConfig.enabled}
              onClick={() =>
                updateTokenNotificationConfig({
                  milestoneStepAlertsEnabled:
                    !tokenNotificationConfig.milestoneStepAlertsEnabled,
                })
              }
              className={`px-3 py-1 rounded-lg text-[11px] font-medium border cursor-pointer shrink-0 ${
                tokenNotificationConfig.milestoneStepAlertsEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'
              }`}
            >
              {tokenNotificationConfig.milestoneStepAlertsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
              Popup Increment Interval
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 20, 25].map((step) => {
                const active = tokenNotificationConfig.milestoneStepPct === step;
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={
                      !tokenNotificationConfig.enabled ||
                      !tokenNotificationConfig.milestoneStepAlertsEnabled
                    }
                    onClick={() => updateTokenNotificationConfig({ milestoneStepPct: step })}
                    className={`py-1.5 rounded-xl text-[11px] font-medium border cursor-pointer ${
                      active
                        ? 'bg-[#00A896] text-white border-[#00A896]'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Every {step}%
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => triggerTokenAlertPreview('milestone')}
              className="px-3 py-1.5 rounded-xl bg-[#0B1E38] hover:bg-[#132c4f] text-white text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00A896]" />
              <span>Preview {tokenNotificationConfig.milestoneStepPct}% Popup</span>
            </button>
            <button
              type="button"
              onClick={() => triggerTokenAlertPreview('threshold')}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Preview {tokenNotificationConfig.warningThresholdPct}% Warning</span>
            </button>
            <button
              type="button"
              onClick={resetTokenAlertWatermarks}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Alerts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
