<template>
  <div class="page-shell">
    <div class="bg-grid"></div>
    <main class="layout">
      <section class="control-panel panel-card">
        <div class="panel-header">
          <p class="eyebrow">AI MEDIA CONSOLE</p>
          <h1>媒体生成控制台</h1>
          <p class="subtext">最小可用版演示：前端直传 Data URL，后端流式代理上游 SSE。</p>
        </div>

        <div class="field-group">
          <label>生成模式</label>
          <div class="mode-grid">
            <button
              v-for="mode in modeOptions"
              :key="mode.value"
              type="button"
              class="mode-btn"
              :class="{ active: form.mode === mode.value }"
              @click="applyMode(mode.value)"
            >
              <span>{{ mode.label }}</span>
              <small>{{ mode.hint }}</small>
            </button>
          </div>
        </div>

        <div class="field-group">
          <label for="model">模型</label>
          <div class="select-shell">
            <select id="model" v-model="form.model" class="input-control select-control">
              <option v-for="item in currentModels" :key="item.value" :value="item.value">
                {{ item.label }}｜{{ item.size }}
              </option>
            </select>
          </div>
          <div v-if="selectedModelMeta" class="model-meta-card">
            <div>
              <strong>{{ selectedModelMeta.label }}</strong>
              <p>{{ selectedModelMeta.value }}</p>
            </div>
            <div class="meta-tags">
              <span>{{ selectedModelMeta.description }}</span>
              <span>{{ selectedModelMeta.size }}</span>
            </div>
          </div>
        </div>

        <div class="field-group">
          <label for="prompt">Prompt</label>
          <textarea
            id="prompt"
            v-model="form.prompt"
            class="input-control textarea"
            placeholder="请输入生成提示词，例如：未来感实验室里，机械白虎机甲缓缓抬头，镜头推进。"
          />
        </div>

        <div class="field-group">
          <div class="upload-head">
            <label for="images">参考图片</label>
            <span>当前模式需 {{ currentRule.minImages }} - {{ currentRule.maxImages }} 张</span>
          </div>
          <label class="upload-box" for="images">
            <input id="images" type="file" accept="image/*" multiple @change="onFileChange" />
            <span>点击上传图片，前端会直接转为 Data URL</span>
          </label>
          <div v-if="imageItems.length" class="thumb-grid">
            <div v-for="item in imageItems" :key="item.name + item.dataUrl" class="thumb-card">
              <img :src="item.dataUrl" :alt="item.name" />
              <p>{{ item.name }}</p>
            </div>
          </div>
        </div>

        <div class="action-row">
          <button class="submit-btn" :disabled="!canSubmit" @click="submitWithState">
            {{ canSubmit ? '开始生成' : '生成中...' }}
          </button>
          <div class="status-chip" :class="status">
            {{ statusText }}
          </div>
        </div>

        <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
      </section>

      <section class="preview-panel panel-card">
        <div class="preview-head">
          <h2>实时结果</h2>
          <p>支持生成中提醒、流式文本展示、最终图片/视频预览。</p>
        </div>

        <div v-if="status === 'idle'" class="placeholder-box">
          <p>提交任务后，这里会显示流式推理、内容输出和最终媒体结果。</p>
        </div>

        <div v-else class="result-stack">
          <div class="stream-box">
            <h3>状态</h3>
            <p>{{ statusText }}</p>
          </div>

          <div v-if="streamReasoning" class="stream-box">
            <h3>reasoning_content</h3>
            <pre>{{ streamReasoning }}</pre>
          </div>

          <div v-if="streamContent" class="stream-box">
            <h3>content</h3>
            <pre>{{ streamContent }}</pre>
          </div>

          <div v-if="finalMediaUrl" class="media-box">
            <h3>最终媒体</h3>
            <img v-if="previewType === 'image'" :src="finalMediaUrl" alt="生成结果" class="media-view" />
            <video v-else :src="finalMediaUrl" controls class="media-view"></video>
            <a :href="finalMediaUrl" target="_blank" rel="noreferrer">打开原始链接</a>
          </div>

          <div v-else-if="status === 'success'" class="stream-box warning-box">
            <h3>未提取到媒体链接</h3>
            <p>已保留完整流式文本，便于演示和排查。</p>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { useMediaDemo } from './api'

const {
  form,
  imageItems,
  status,
  statusText,
  streamReasoning,
  streamContent,
  finalMediaUrl,
  errorMessage,
  currentModels,
  selectedModelMeta,
  currentRule,
  canSubmit,
  previewType,
  modeOptions,
  applyMode,
  handleFiles,
  submitWithState,
} = useMediaDemo()

async function onFileChange(event) {
  try {
    await handleFiles(event.target.files)
  } catch (error) {
    window.alert(error instanceof Error ? error.message : '图片处理失败')
  } finally {
    event.target.value = ''
  }
}
</script>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #07111f;
  color: #eaf2ff;
}

:global(button),
:global(input),
:global(select),
:global(textarea) {
  font: inherit;
}

.page-shell {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at top, rgba(46, 123, 255, 0.24), transparent 34%),
    radial-gradient(circle at right, rgba(0, 255, 214, 0.12), transparent 25%),
    #07111f;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(124, 150, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(124, 150, 255, 0.08) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.9), transparent 90%);
}

.layout {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(360px, 480px) minmax(420px, 1fr);
  gap: 24px;
  padding: 32px;
}

.panel-card {
  border: 1px solid rgba(127, 166, 255, 0.22);
  background: rgba(9, 19, 36, 0.88);
  backdrop-filter: blur(18px);
  border-radius: 24px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
}

.control-panel,
.preview-panel {
  padding: 28px;
}

.panel-header h1,
.preview-head h2 {
  margin: 8px 0 10px;
  font-size: 28px;
}

.eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.24em;
  color: #84b8ff;
}

.subtext,
.preview-head p,
.upload-head span,
.mode-btn small,
.placeholder-box p,
.stream-box p,
.error-text,
.thumb-card p,
.media-box a,
.model-meta-card p {
  color: #99a9c7;
}

.field-group {
  margin-top: 22px;
}

.field-group label,
.upload-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
}

.mode-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.mode-btn {
  width: 100%;
  min-height: 96px;
  border: 1px solid rgba(127, 166, 255, 0.18);
  border-radius: 18px;
  background: rgba(14, 27, 49, 0.92);
  color: #eaf2ff;
  padding: 16px 18px;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, background 0.2s ease;
}

.mode-btn span {
  display: block;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  color: #f4f7ff;
}

.mode-btn small {
  display: block;
  font-size: 12px;
  line-height: 1.6;
  color: #99a9c7;
}

.mode-btn.active {
  background: linear-gradient(180deg, rgba(18, 41, 74, 0.98), rgba(10, 23, 42, 0.96));
}

.input-control {
  width: 100%;
  border: 1px solid rgba(127, 166, 255, 0.18);
  border-radius: 16px;
  background: rgba(12, 23, 42, 0.82);
  color: #eaf2ff;
  padding: 14px 16px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-control::placeholder {
  color: #6f83a8;
}

.input-control:focus {
  border-color: rgba(72, 226, 255, 0.72);
  box-shadow: 0 0 0 1px rgba(72, 226, 255, 0.18), 0 10px 24px rgba(35, 117, 255, 0.12);
}

.select-shell {
  position: relative;
}

.select-shell::after {
  content: '';
  position: absolute;
  right: 18px;
  top: 50%;
  width: 10px;
  height: 10px;
  border-right: 2px solid rgba(143, 234, 255, 0.9);
  border-bottom: 2px solid rgba(143, 234, 255, 0.9);
  transform: translateY(-70%) rotate(45deg);
  pointer-events: none;
}

.select-control {
  appearance: none;
  padding-right: 48px;
  cursor: pointer;
}

.mode-btn.active,
.mode-btn:hover {
  border-color: rgba(72, 226, 255, 0.72);
  box-shadow: 0 0 0 1px rgba(72, 226, 255, 0.2), 0 12px 30px rgba(35, 117, 255, 0.16);
  transform: translateY(-1px);
}

.mode-btn:hover small,
.mode-btn.active small {
  color: #bed4ff;
}

.model-meta-card {
  margin-top: 12px;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid rgba(127, 166, 255, 0.16);
  background: rgba(10, 20, 38, 0.72);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.select-control option {
  color: #07111f;
}

.model-meta-card strong {
  display: block;
  font-size: 14px;
}

.model-meta-card p {
  margin: 6px 0 0;
  font-size: 12px;
  word-break: break-all;
}

.meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.meta-tags span {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(56, 216, 255, 0.12);
  color: #8feaff;
  font-size: 12px;
  white-space: nowrap;
}

.textarea {
  min-height: 140px;
  resize: vertical;
}

.upload-box {
  min-height: 120px;
  border: 1px dashed rgba(126, 210, 255, 0.42);
  border-radius: 18px;
  background: rgba(12, 23, 42, 0.75);
  display: grid;
  place-items: center;
  text-align: center;
  padding: 18px;
  cursor: pointer;
}

.upload-box input {
  display: none;
}

.thumb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.thumb-card {
  background: rgba(13, 27, 50, 0.9);
  border: 1px solid rgba(127, 166, 255, 0.16);
  border-radius: 16px;
  padding: 8px;
}

.thumb-card img {
  width: 100%;
  height: 78px;
  object-fit: cover;
  border-radius: 10px;
}

.thumb-card p {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.4;
  word-break: break-all;
}

.action-row {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  align-items: center;
}

.submit-btn {
  border: none;
  min-width: 148px;
  padding: 14px 22px;
  border-radius: 16px;
  background: linear-gradient(135deg, #38d8ff, #2d5bff);
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.status-chip {
  padding: 10px 14px;
  border-radius: 999px;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.08);
}

.status-chip.submitting,
.status-chip.streaming {
  color: #73ecff;
}

.status-chip.success {
  color: #7dffb8;
}

.status-chip.failed,
.error-text {
  color: #ff8d9a;
}

.preview-panel {
  min-height: calc(100vh - 64px);
}

.placeholder-box,
.stream-box,
.media-box {
  border: 1px solid rgba(127, 166, 255, 0.16);
  background: rgba(10, 19, 37, 0.84);
  border-radius: 18px;
  padding: 18px;
}

.result-stack {
  display: grid;
  gap: 16px;
  margin-top: 18px;
}

.stream-box h3,
.media-box h3 {
  margin-top: 0;
}

.stream-box pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  color: #dbe7ff;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  font-size: 13px;
  line-height: 1.65;
}

.media-view {
  width: 100%;
  max-height: 520px;
  object-fit: contain;
  border-radius: 14px;
  background: #030712;
}

.media-box a {
  display: inline-block;
  margin-top: 12px;
}

.warning-box {
  border-color: rgba(255, 196, 101, 0.3);
}

@media (max-width: 1080px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .preview-panel {
    min-height: auto;
  }

  .model-meta-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .meta-tags {
    justify-content: flex-start;
  }
}
</style>
