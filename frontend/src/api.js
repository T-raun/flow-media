import { computed, reactive, ref } from 'vue'

const API_BASE_URL = 'http://127.0.0.1:8010'

const MODE_OPTIONS = [
  { value: 'image_text', label: '文生图 / 图生图', hint: '支持纯文本或单图参考生成图片' },
  { value: 'video_text', label: '文生视频', hint: '仅用提示词直接生成视频' },
  { value: 'video_frames', label: '首尾帧生成视频', hint: '上传 1-2 张图作为视频帧参考' },
  { value: 'video_multi', label: '多图生成视频', hint: '上传 2-3 张图生成视频' },
]

const MODEL_GROUPS = {
  image_text: [
    { value: 'gemini-3.1-flash-image', label: 'Gemini 3.1 Flash 官方接口', description: 'generateContent 文生图', size: '1:1 / 1K' },
    { value: 'gemini-2.5-flash-image-landscape', label: 'Gemini 2.5 Flash 横屏', description: '图/文生图', size: '横屏' },
    { value: 'gemini-2.5-flash-image-portrait', label: 'Gemini 2.5 Flash 竖屏', description: '图/文生图', size: '竖屏' },
    { value: 'gemini-3.0-pro-image-landscape', label: 'Gemini 3.0 Pro 横屏', description: '图/文生图', size: '横屏' },
    { value: 'gemini-3.0-pro-image-portrait', label: 'Gemini 3.0 Pro 竖屏', description: '图/文生图', size: '竖屏' },
    { value: 'gemini-3.0-pro-image-square', label: 'Gemini 3.0 Pro 方图', description: '图/文生图', size: '方图' },
    { value: 'gemini-3.0-pro-image-four-three', label: 'Gemini 3.0 Pro 横屏 4:3', description: '图/文生图', size: '横屏 4:3' },
    { value: 'gemini-3.0-pro-image-three-four', label: 'Gemini 3.0 Pro 竖屏 3:4', description: '图/文生图', size: '竖屏 3:4' },
    { value: 'gemini-3.0-pro-image-landscape-2k', label: 'Gemini 3.0 Pro 横屏 2K', description: '图/文生图(2K)', size: '横屏' },
    { value: 'gemini-3.0-pro-image-portrait-2k', label: 'Gemini 3.0 Pro 竖屏 2K', description: '图/文生图(2K)', size: '竖屏' },
    { value: 'gemini-3.0-pro-image-square-2k', label: 'Gemini 3.0 Pro 方图 2K', description: '图/文生图(2K)', size: '方图' },
    { value: 'gemini-3.0-pro-image-four-three-2k', label: 'Gemini 3.0 Pro 横屏 4:3 2K', description: '图/文生图(2K)', size: '横屏 4:3' },
    { value: 'gemini-3.0-pro-image-three-four-2k', label: 'Gemini 3.0 Pro 竖屏 3:4 2K', description: '图/文生图(2K)', size: '竖屏 3:4' },
    { value: 'gemini-3.0-pro-image-landscape-4k', label: 'Gemini 3.0 Pro 横屏 4K', description: '图/文生图(4K)', size: '横屏' },
    { value: 'gemini-3.0-pro-image-portrait-4k', label: 'Gemini 3.0 Pro 竖屏 4K', description: '图/文生图(4K)', size: '竖屏' },
    { value: 'gemini-3.0-pro-image-square-4k', label: 'Gemini 3.0 Pro 方图 4K', description: '图/文生图(4K)', size: '方图' },
    { value: 'gemini-3.0-pro-image-four-three-4k', label: 'Gemini 3.0 Pro 横屏 4:3 4K', description: '图/文生图(4K)', size: '横屏 4:3' },
    { value: 'gemini-3.0-pro-image-three-four-4k', label: 'Gemini 3.0 Pro 竖屏 3:4 4K', description: '图/文生图(4K)', size: '竖屏 3:4' },
    { value: 'imagen-4.0-generate-preview-landscape', label: 'Imagen 4 Preview 横屏', description: '图/文生图', size: '横屏' },
    { value: 'imagen-4.0-generate-preview-portrait', label: 'Imagen 4 Preview 竖屏', description: '图/文生图', size: '竖屏' },
    { value: 'gemini-3.1-flash-image-landscape', label: 'Gemini 3.1 Flash 横屏', description: '图/文生图', size: '横屏' },
    { value: 'gemini-3.1-flash-image-portrait', label: 'Gemini 3.1 Flash 竖屏', description: '图/文生图', size: '竖屏' },
    { value: 'gemini-3.1-flash-image-square', label: 'Gemini 3.1 Flash 方图', description: '图/文生图', size: '方图' },
    { value: 'gemini-3.1-flash-image-four-three', label: 'Gemini 3.1 Flash 横屏 4:3', description: '图/文生图', size: '横屏 4:3' },
    { value: 'gemini-3.1-flash-image-three-four', label: 'Gemini 3.1 Flash 竖屏 3:4', description: '图/文生图', size: '竖屏 3:4' },
    { value: 'gemini-3.1-flash-image-landscape-2k', label: 'Gemini 3.1 Flash 横屏 2K', description: '图/文生图(2K)', size: '横屏' },
    { value: 'gemini-3.1-flash-image-portrait-2k', label: 'Gemini 3.1 Flash 竖屏 2K', description: '图/文生图(2K)', size: '竖屏' },
    { value: 'gemini-3.1-flash-image-square-2k', label: 'Gemini 3.1 Flash 方图 2K', description: '图/文生图(2K)', size: '方图' },
    { value: 'gemini-3.1-flash-image-four-three-2k', label: 'Gemini 3.1 Flash 横屏 4:3 2K', description: '图/文生图(2K)', size: '横屏 4:3' },
    { value: 'gemini-3.1-flash-image-three-four-2k', label: 'Gemini 3.1 Flash 竖屏 3:4 2K', description: '图/文生图(2K)', size: '竖屏 3:4' },
    { value: 'gemini-3.1-flash-image-landscape-4k', label: 'Gemini 3.1 Flash 横屏 4K', description: '图/文生图(4K)', size: '横屏' },
    { value: 'gemini-3.1-flash-image-portrait-4k', label: 'Gemini 3.1 Flash 竖屏 4K', description: '图/文生图(4K)', size: '竖屏' },
    { value: 'gemini-3.1-flash-image-square-4k', label: 'Gemini 3.1 Flash 方图 4K', description: '图/文生图(4K)', size: '方图' },
    { value: 'gemini-3.1-flash-image-four-three-4k', label: 'Gemini 3.1 Flash 横屏 4:3 4K', description: '图/文生图(4K)', size: '横屏 4:3' },
    { value: 'gemini-3.1-flash-image-three-four-4k', label: 'Gemini 3.1 Flash 竖屏 3:4 4K', description: '图/文生图(4K)', size: '竖屏 3:4' },
  ],
  video_text: [
    { value: 'veo_3_1_t2v_fast_portrait', label: 'Veo 3.1 Fast 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_3_1_t2v_fast_landscape', label: 'Veo 3.1 Fast 横屏', description: '文生视频', size: '横屏' },
    { value: 'veo_2_1_fast_d_15_t2v_portrait', label: 'Veo 2.1 Fast 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_2_1_fast_d_15_t2v_landscape', label: 'Veo 2.1 Fast 横屏', description: '文生视频', size: '横屏' },
    { value: 'veo_2_0_t2v_portrait', label: 'Veo 2.0 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_2_0_t2v_landscape', label: 'Veo 2.0 横屏', description: '文生视频', size: '横屏' },
    { value: 'veo_3_1_t2v_fast_portrait_ultra', label: 'Veo 3.1 Fast Ultra 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_3_1_t2v_fast_ultra', label: 'Veo 3.1 Fast Ultra 横屏', description: '文生视频', size: '横屏' },
    { value: 'veo_3_1_t2v_fast_portrait_ultra_relaxed', label: 'Veo 3.1 Fast Ultra Relaxed 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_3_1_t2v_fast_ultra_relaxed', label: 'Veo 3.1 Fast Ultra Relaxed 横屏', description: '文生视频', size: '横屏' },
    { value: 'veo_3_1_t2v_portrait', label: 'Veo 3.1 竖屏', description: '文生视频', size: '竖屏' },
    { value: 'veo_3_1_t2v_landscape', label: 'Veo 3.1 横屏', description: '文生视频', size: '横屏' },
  ],
  video_frames: [
    { value: 'veo_3_1_i2v_s_fast_portrait_fl', label: 'Veo 3.1 I2V Fast 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_3_1_i2v_s_fast_fl_landscape', label: 'Veo 3.1 I2V Fast 横屏', description: '图生视频', size: '横屏' },
    { value: 'veo_2_1_fast_d_15_i2v_portrait', label: 'Veo 2.1 I2V 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_2_1_fast_d_15_i2v_landscape', label: 'Veo 2.1 I2V 横屏', description: '图生视频', size: '横屏' },
    { value: 'veo_2_0_i2v_portrait', label: 'Veo 2.0 I2V 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_2_0_i2v_landscape', label: 'Veo 2.0 I2V 横屏', description: '图生视频', size: '横屏' },
    { value: 'veo_3_1_i2v_s_fast_portrait_ultra_fl', label: 'Veo 3.1 I2V Ultra 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_3_1_i2v_s_fast_ultra_fl', label: 'Veo 3.1 I2V Ultra 横屏', description: '图生视频', size: '横屏' },
    { value: 'veo_3_1_i2v_s_fast_portrait_ultra_relaxed', label: 'Veo 3.1 I2V Relaxed 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_3_1_i2v_s_fast_ultra_relaxed', label: 'Veo 3.1 I2V Relaxed 横屏', description: '图生视频', size: '横屏' },
    { value: 'veo_3_1_i2v_s_portrait', label: 'Veo 3.1 I2V 竖屏', description: '图生视频', size: '竖屏' },
    { value: 'veo_3_1_i2v_s_landscape', label: 'Veo 3.1 I2V 横屏', description: '图生视频', size: '横屏' },
  ],
  video_multi: [
    { value: 'veo_3_1_r2v_fast_portrait', label: 'Veo 3.1 R2V Fast 竖屏', description: '多图视频', size: '竖屏' },
    { value: 'veo_3_1_r2v_fast', label: 'Veo 3.1 R2V Fast 横屏', description: '多图视频', size: '横屏' },
    { value: 'veo_3_1_r2v_fast_portrait_ultra', label: 'Veo 3.1 R2V Ultra 竖屏', description: '多图视频', size: '竖屏' },
    { value: 'veo_3_1_r2v_fast_ultra', label: 'Veo 3.1 R2V Ultra 横屏', description: '多图视频', size: '横屏' },
    { value: 'veo_3_1_r2v_fast_portrait_ultra_relaxed', label: 'Veo 3.1 R2V Relaxed 竖屏', description: '多图视频', size: '竖屏' },
    { value: 'veo_3_1_r2v_fast_ultra_relaxed', label: 'Veo 3.1 R2V Relaxed 横屏', description: '多图视频', size: '横屏' },
  ],
}

const MODE_RULES = {
  image_text: { minImages: 0, maxImages: 1, mediaType: 'image' },
  video_text: { minImages: 0, maxImages: 0, mediaType: 'video' },
  video_frames: { minImages: 1, maxImages: 2, mediaType: 'video' },
  video_multi: { minImages: 2, maxImages: 3, mediaType: 'video' },
}

function buildInitialForm() {
  return {
    mode: 'image_text',
    model: MODEL_GROUPS.image_text[0].value,
    prompt: '',
  }
}

async function fileToDataUrl(file) {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error(`文件读取失败：${file.name}`))
    reader.readAsDataURL(file)
  })
}

function extractMediaUrl(text) {
  if (!text) return ''

  const markdownImageMatch = text.match(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/i)
  if (markdownImageMatch) return markdownImageMatch[1]

  const rawUrlMatch = text.match(/https?:\/\/[^\s)"']+/i)
  return rawUrlMatch?.[0] ?? ''
}

function getErrorMessage(error) {
  if (!error) return ''
  if (typeof error === 'string') return error
  if (typeof error.message === 'string' && error.message) return error.message
  return '上游返回异常'
}

async function parseSseStream(response, handlers) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() ?? ''

    for (const chunk of chunks) {
      const lines = chunk.split('\n')
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        const raw = line.slice(5).trim()
        if (!raw) continue
        if (raw === '[DONE]') {
          handlers.onDone?.()
          continue
        }

        try {
          const parsed = JSON.parse(raw)
          handlers.onData?.(parsed)
        } catch (error) {
          handlers.onText?.(raw)
        }
      }
    }
  }

  if (buffer.trim()) {
    const line = buffer.trim()
    if (line.startsWith('data:')) {
      const raw = line.slice(5).trim()
      if (raw && raw !== '[DONE]') {
        try {
          handlers.onData?.(JSON.parse(raw))
        } catch {
          handlers.onText?.(raw)
        }
      }
    }
  }
}

export function useMediaDemo() {
  const form = reactive(buildInitialForm())
  const imageItems = ref([])
  const status = ref('idle')
  const statusText = ref('等待提交任务')
  const streamReasoning = ref('')
  const streamContent = ref('')
  const finalMediaUrl = ref('')
  const errorMessage = ref('')

  const currentModels = computed(() => MODEL_GROUPS[form.mode])
  const selectedModelMeta = computed(() => currentModels.value.find((item) => item.value === form.model) ?? null)
  const currentRule = computed(() => MODE_RULES[form.mode])
  const canSubmit = computed(() => status.value !== 'submitting' && status.value !== 'streaming')
  const previewType = computed(() => currentRule.value.mediaType)

  function resetResult() {
    streamReasoning.value = ''
    streamContent.value = ''
    finalMediaUrl.value = ''
    errorMessage.value = ''
  }

  function applyMode(nextMode) {
    form.mode = nextMode
    form.model = MODEL_GROUPS[nextMode][0].value
    const rule = MODE_RULES[nextMode]
    if (imageItems.value.length > rule.maxImages) {
      imageItems.value = imageItems.value.slice(0, rule.maxImages)
    }
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || [])
    if (!files.length) return

    if (currentRule.value.maxImages === 0) {
      throw new Error('当前模式不支持上传图片')
    }

    if (files.length < currentRule.value.minImages || files.length > currentRule.value.maxImages) {
      throw new Error(`当前模式需上传 ${currentRule.value.minImages} - ${currentRule.value.maxImages} 张图片`)
    }

    const nextImages = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        throw new Error(`仅支持图片文件：${file.name}`)
      }
      const dataUrl = await fileToDataUrl(file)
      nextImages.push({ name: file.name, dataUrl })
    }

    imageItems.value = nextImages.slice(0, currentRule.value.maxImages)
  }

  function validateForm() {
    if (!form.prompt.trim()) {
      throw new Error('请输入提示词后再提交')
    }

    const count = imageItems.value.length
    if (count < currentRule.value.minImages) {
      throw new Error(`当前模式至少需要上传 ${currentRule.value.minImages} 张图片`)
    }

    if (count > currentRule.value.maxImages) {
      throw new Error(`当前模式最多支持 ${currentRule.value.maxImages} 张图片`)
    }
  }

  async function submit() {
    validateForm()
    resetResult()
    status.value = 'submitting'
    statusText.value = '任务已提交，正在生成中...'

    const response = await fetch(`${API_BASE_URL}/api/generate/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: form.mode,
        model: form.model,
        prompt: form.prompt,
        images: imageItems.value.map((item) => item.dataUrl),
      }),
    })

    if (!response.ok || !response.body) {
      let detail = '后端请求失败'
      try {
        const data = await response.json()
        detail = data.detail || detail
      } catch {}
      throw new Error(detail)
    }

    await parseSseStream(response, {
      onData(payload) {
        if (payload.error) {
          throw new Error(getErrorMessage(payload.error))
        }

        const delta = payload.choices?.[0]?.delta ?? {}
        const reasoning = delta.reasoning_content ?? ''
        const content = delta.content ?? ''

        if (status.value !== 'streaming') {
          status.value = 'streaming'
          statusText.value = '正在流式接收结果...'
        }

        if (reasoning) {
          streamReasoning.value += reasoning
        }
        if (content) {
          streamContent.value += content
          if (!finalMediaUrl.value) {
            finalMediaUrl.value = extractMediaUrl(streamContent.value)
          }
        }
      },
      onText(raw) {
        if (status.value !== 'streaming') {
          status.value = 'streaming'
          statusText.value = '正在流式接收结果...'
        }
        streamContent.value += `${raw}\n`
        if (!finalMediaUrl.value) {
          finalMediaUrl.value = extractMediaUrl(streamContent.value)
        }
      },
      onDone() {
        if (!finalMediaUrl.value) {
          finalMediaUrl.value = extractMediaUrl(`${streamReasoning.value}\n${streamContent.value}`)
        }
      },
    })

    status.value = 'success'
    statusText.value = finalMediaUrl.value ? '生成完成，已提取最终媒体结果' : '生成完成，但未提取到媒体链接'
  }

  async function submitWithState() {
    try {
      await submit()
    } catch (error) {
      status.value = 'failed'
      statusText.value = '生成失败，请检查输入或后端日志'
      errorMessage.value = error instanceof Error ? error.message : '未知错误'
    }
  }

  return {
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
    modeOptions: MODE_OPTIONS,
    applyMode,
    handleFiles,
    submitWithState,
  }
}
