import type { ProjectDocumentation } from '../docs'

export const aiCallAgentDocs: ProjectDocumentation = {
  slug: 'ai-call-agent',
  updatedLabel: 'RELEASE v2.0.0',
  pages: [
    {
      id: 'introduction',
      label: 'Architecture & Hybrid Voice',
      group: 'Getting Started',
      categoryLabel: 'GETTING STARTED',
      readTime: '7 MIN READ',
      title: 'AI Call Agent',
      subtitle: 'Hybrid Realtime + TwiML Phone Receptionist & VoxDesk Console (v2.0)',
      lead: 'A production-ready FastAPI + WebSocket AI phone receptionist supporting both Twilio TwiML <Gather> turn-taking and <Connect><Stream> realtime audio, paired with a dual-mode React 19 + TypeScript voice operations console and zero-cost neural edge-tts speech playback.',
      sections: [
        {
          id: 'hybrid-architecture',
          title: 'Dual voice paths + free-first LLM matrix',
          blocks: [
            {
              type: 'callout',
              variant: 'note',
              title: 'LIVE DEPLOYMENT',
              text: 'Frontend preview live on Vercel at https://kamal-ai-call-agent.vercel.app/ — full-stack Docker voice server (FastAPI + WebSockets + neural edge-tts + Twilio webhooks) live on Render at https://ai-call-agent-f2wq.onrender.com/.',
            },
            {
              type: 'principles',
              items: [
                {
                  num: '01',
                  title: 'Hybrid Telephony Modes',
                  body: 'VOICE_MODE=gather handles Twilio <Gather input="speech dtmf" bargeIn="true"> webhooks across every free and paid LLM; VOICE_MODE=stream upgrades to /ws/twilio-media for sub-second 8kHz g711_ulaw streaming.',
                },
                {
                  num: '02',
                  title: '$0 Live Browser Softphone',
                  body: 'Test spoken multi-turn conversations immediately over /ws/browser-call with server-synthesized neural edge-tts MP3 audio, echo-gated microphone turn-taking, and zero Twilio spend.',
                },
                {
                  num: '03',
                  title: 'Fail-Closed Security Posture',
                  body: 'Enforces X-Twilio-Signature checks on HTTP webhooks and WebSocket upgrades, HTTPS enforcement, operator auth, outbound allowlists, call/token caps, PII log redaction, and caller data deletion.',
                },
              ],
            },
            {
              type: 'table',
              columns: ['SUBSYSTEM', 'LOCATION', 'TECH / PROTOCOL', 'RESPONSIBILITY'],
              rows: [
                ['FastAPI App Factory', 'app/__init__.py, run.py', 'FastAPI, Uvicorn', 'Mounts routers, CORS, CSP & security headers, log redaction, and web/dist static hosting'],
                ['Telephony & WS Routes', 'app/routes.py, app/realtime.py', 'TwiML, WebSockets', '/voice/incoming, /voice/respond, /ws/twilio-media, /ws/browser-call, and caller barge-in'],
                ['Neural TTS Engine', 'app/tts.py', 'edge-tts (MP3)', 'POST /api/v1/tts synthesizing neural voices with 700-char cap and 32-entry LRU cache'],
                ['Agent & Tools', 'app/agent.py, app/tools.py', 'Function calling', 'ReceptionistAgent budgets, prompt-injection boundary, and 8 allowlisted receptionist tools'],
                ['LLM Provider Layer', 'app/llm.py', 'OpenAI-compatible / Rule', 'Hot-swappable rule, ollama, groq, gemini, openai, and echo backends via server .env'],
                ['Persistence & Booking', 'app/database.py, app/booking_adapter.py', 'SQLite / httpx', 'Call transcripts, services, schedule slots, templates, and Java booking-engine REST adapter'],
                ['Security Controls', 'app/security.py, app/outbound.py, app/redaction.py', 'HMAC, SSRF, Caps', 'Twilio signature checks, AdminAuthRateLimiter, outbound allowlist/rate caps, and log masking'],
                ['VoxDesk Web Console', 'web/src/', 'React 19, TS, Vite 8', 'Live overview, echo-gated voice simulator, call logs, schedule desk, Studio, and LegalModal'],
              ],
            },
          ],
        },
        {
          id: 'provider-matrix',
          title: 'Free-first & paid LLM provider matrix',
          blocks: [
            {
              type: 'table',
              columns: ['LLM_PROVIDER', 'TIER', 'DEFAULT MODEL', 'NOTES'],
              rows: [
                ['rule', 'Free offline', 'rule-slot-filler-v1', 'Default zero-key brain reading live DB services, slots, and FAQs with spoken time parsing'],
                ['ollama', 'Free local', 'llama3.2', 'Local OpenAI-compatible inference via OLLAMA_BASE_URL (SSRF-validated)'],
                ['groq', 'Free cloud tier', 'llama-3.3-70b-versatile', 'Ultra-fast (~250ms) tool-calling cloud inference recommended for live voice'],
                ['gemini', 'Free cloud tier', 'gemini-2.5-flash', 'Google AI Studio OpenAI-compatible endpoint with tool calling'],
                ['openai', 'Paid production', 'gpt-4o-mini', 'Production chat completions and optional gpt-4o-realtime-preview speech-to-speech'],
                ['echo', 'Free offline', 'deterministic-echo', 'Repeats caller utterances for webhook and WebSocket smoke testing'],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'voice-and-softphone',
      label: 'Webhooks, TTS & Echo Gating',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '7 MIN READ',
      title: 'AI Call Agent',
      subtitle: 'Twilio Voice Routing, Neural edge-tts Cache & Echo-Gated Mic Lifecycle',
      lead: 'How app/routes.py, app/tts.py, and web/src/App.tsx coordinate live voice turns without duplicate speech chunks or speaker self-echo.',
      sections: [
        {
          id: 'neural-tts-cache',
          title: 'Bounded LRU neural TTS synthesis (app/tts.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'POST /api/v1/tts strips markdown/formatting via clean_spoken_text(), enforces a 700-character limit, maps Twilio Polly/display voice names to free Microsoft neural edge-tts voices (default en-US-AvaMultilingualNeural), and caches up to 32 synthesized MP3 payloads in an OrderedDict protected by asyncio.Lock.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/tts.py',
              code: `neural_voice = resolve_neural_voice(voice, language)\ncache_key = (neural_voice, cleaned)\n\nasync with _cache_lock:\n    cached = _cache.get(cache_key)\n    if cached is not None:\n        _cache.move_to_end(cache_key)\n        return cached\n\ncommunicate = edge_tts.Communicate(cleaned, neural_voice, rate="+3%")\nchunks = [chunk["data"] async for chunk in communicate.stream() if chunk.get("type") == "audio" and chunk.get("data")]`,
            },
          ],
        },
        {
          id: 'echo-gated-mic',
          title: 'Strict audio gating & echo tail suppression (web/src/App.tsx)',
          blocks: [
            {
              type: 'list',
              items: [
                { title: 'Word-Overlap Deduplication', detail: 'mergeRecognitionResults() and committedPrefixRef prevent Chrome Web Speech interim restarts from repeating words or splitting one spoken sentence into multiple turns.' },
                { title: 'Duration-Synced Playback Watchdog', detail: 'speakAloud() syncs its safety timer to audio.duration (polling speechSynthesis.speaking on browser fallback) and always pauses/cancels active audio before releasing the mic.' },
                { title: 'abort() + 380ms Cooldown', detail: 'stopListeningCycle() calls rec.abort() to discard buffered speaker audio instead of finalizing it, cancels pending restart timers, and waits 380ms after audio.onended for room reverb decay.' },
                { title: 'Echo Phrase Stripper', detail: 'stripTrailingAgentEcho() discards leading recognized words matching a contiguous span of the agent’s just-spoken text within 2.6 seconds of playback ending.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'agent-tools-and-booking',
      label: 'Agent Tools & Booking Adapter',
      group: 'Code Deep Dive',
      categoryLabel: 'CODE DEEP DIVE',
      readTime: '6 MIN READ',
      title: 'AI Call Agent',
      subtitle: '8 Receptionist Tools, Industry Templates & Java Booking Engine Bridge',
      lead: 'Inside app/agent.py, app/tools.py, and app/booking_adapter.py: unified tool execution across standalone SQLite and the Java 17 booking-engine REST API.',
      sections: [
        {
          id: 'eight-tools',
          title: 'Allowlisted receptionist toolset',
          blocks: [
            {
              type: 'table',
              columns: ['TOOL NAME', 'PURPOSE'],
              rows: [
                ['search_knowledge_base', 'Looks up FAQ answers, policies, hours, and pricing from SQLite knowledge entries'],
                ['check_availability', 'Queries open slots by service and day across local SQLite or booking-engine /api/v1/state'],
                ['book_appointment', 'Books an appointment slot with caller contact details and returns confirmation code'],
                ['lookup_appointments', 'Retrieves existing bookings scoped by caller phone or code (blocks empty table dumps)'],
                ['reschedule_appointment', 'Moves an active booking to a new open day/slot preserving appointment identity'],
                ['cancel_appointment', 'Cancels a verified booking and frees slot capacity'],
                ['take_message_or_callback', 'Persists structured callback tickets surfaced in the VoxDesk queue'],
                ['request_human_transfer', 'Signals Twilio <Dial> transfer to TRANSFER_NUMBER when urgent human escalation is needed'],
              ],
            },
          ],
        },
        {
          id: 'dual-booking-adapter',
          title: 'Local SQLite vs. Java booking-engine routing (app/booking_adapter.py)',
          blocks: [
            {
              type: 'paragraph',
              text: 'BookingAdapter routes every availability and mutation call based on the live profile booking_mode setting. When set to local, it queries AgentDatabase (including custom services, HH:MM daily schedule_slots, and 1-click wellness/dental/medical/agency industry templates). When set to booking_engine, it validates the target URL against SSRF rules and invokes the Java 17 REST API over httpx.',
            },
            {
              type: 'code',
              language: 'python',
              filename: 'app/booking_adapter.py',
              code: `def check_availability(self, service: str = "", day: str = "") -> dict[str, Any]:\n    mode, base_url = self._mode_and_url()\n    if mode != "booking_engine":\n        return self._db.check_local_availability(service=service, day=day)\n\n    state_resp = self._request("GET", base_url, "/api/v1/state")\n    state_resp.raise_for_status()\n    state = state_resp.json()`,
            },
          ],
        },
      ],
    },
    {
      id: 'security-and-deployment',
      label: 'Security, Caps & Deployment',
      group: 'Operations & Security',
      categoryLabel: 'OPERATIONS',
      readTime: '6 MIN READ',
      title: 'AI Call Agent',
      subtitle: 'Fail-Closed Validation, Cost Caps, Privacy Compliance & Hosting',
      lead: 'Security controls audited in SECURITY_AUDIT.md plus Docker/Render full-stack and Vercel static-demo deployment workflows.',
      sections: [
        {
          id: 'security-controls',
          title: 'Production fail-closed controls',
          blocks: [
            {
              type: 'list',
              items: [
                { title: 'Startup Guard (validate_security_posture)', detail: 'Refuses startup when APP_ENV != development or PUBLIC_BASE_URL is set unless VALIDATE_TWILIO_SIGNATURE=true, REQUIRE_HTTPS_WEBHOOKS=true, TWILIO_AUTH_TOKEN, https:// URL, and ADMIN_API_KEY are configured.' },
                { title: 'Outbound Allowlist & Caps', detail: 'Real outbound calls (simulate=false) always require ADMIN_API_KEY, match OUTBOUND_ALLOWLIST (and optional country codes), enforce max_outbound_calls_per_hour / day, and pass Twilio time_limit.' },
                { title: 'Prompt-Injection & Secret Scrubbing', detail: 'System prompt isolates caller speech as untrusted input; ALLOWED_TOOLS and max_tool_calls_per_call cap execution; sanitize_agent_reply() masks leaked keys before TTS playback.' },
                { title: 'Privacy & PII Log Redaction', detail: 'AI/logging disclosure starts each call, RedactingLogFilter masks phone numbers and bearer tokens in logs, and /api/v1/privacy/purge-expired + /caller-data handle erasure.' },
              ],
            },
          ],
        },
        {
          id: 'quick-start-and-deploy',
          title: 'Local run, CI & deployment',
          blocks: [
            {
              type: 'terminal',
              command: `python -m venv .venv && .\\.venv\\Scripts\\activate && pip install -r requirements.txt && cd web && npm ci && npm run build && cd .. && python run.py`,
            },
            {
              type: 'callout',
              variant: 'note',
              title: 'DUAL HOSTING OPTIONS',
              text: 'Deploy the full-stack Docker container (FastAPI + WebSockets + neural edge-tts + React dist) via render.yaml and Dockerfile, or import the repo into Vercel (root vercel.json) for a zero-backend localStorage demo preview. GitHub Actions CI (.github/workflows/ci.yml) runs pytest (31 passed), web build, and a live Docker /api/v1/health smoke check on every push.',
            },
          ],
        },
      ],
    },
  ],
}
