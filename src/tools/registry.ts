import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { ToolId } from '@/types';

/** Each tool is code-split so the dashboard loads only what it needs. */
export const TOOL_COMPONENTS: Record<ToolId, LazyExoticComponent<ComponentType>> = {
  'json-formatter': lazy(() => import('./json-formatter/JsonFormatter')),
  'uuid-generator': lazy(() => import('./uuid-generator/UuidGenerator')),
  base64: lazy(() => import('./base64/Base64Tool')),
  'color-converter': lazy(() => import('./color-converter/ColorConverter')),
  'hash-generator': lazy(() => import('./hash-generator/HashGenerator')),
  timestamp: lazy(() => import('./timestamp/TimestampConverter')),
  'jwt-decoder': lazy(() => import('./jwt-decoder/JwtDecoder')),
  'url-encoder': lazy(() => import('./url-encoder/UrlEncoder')),
  'regex-tester': lazy(() => import('./regex-tester/RegexTester')),
  'json-diff': lazy(() => import('./json-diff/JsonDiff')),
  'markdown-preview': lazy(() => import('./markdown-preview/MarkdownPreview')),
  'cron-generator': lazy(() => import('./cron-generator/CronGenerator')),
  'countdown-timer': lazy(() => import('./countdown-timer/CountdownTimer')),
  stopwatch: lazy(() => import('./stopwatch/StopwatchTool')),
  'focus-timer': lazy(() => import('./focus-timer/FocusTimer')),
};
