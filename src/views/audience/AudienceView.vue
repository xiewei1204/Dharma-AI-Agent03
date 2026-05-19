<template>
  <div class="flex flex-col min-h-full">
    <header class="bg-white border-b border-[#E5E1D8] px-8 py-6 sticky top-0 z-10">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-[#2D2D2D]">{{ t('audience.pageTitle') }}</h1>
        </div>
        <button class="border border-[#D4C6A9] text-[#8C7355] px-4 py-2 rounded-lg flex items-center text-xs hover:bg-[#F0EDE5]" @click="syncAll">
          <iconify-icon class="mr-2" icon="ph:cloud-arrow-down-light" width="18"></iconify-icon>
          {{ syncing ? t('audience.sync.syncing') : t('audience.sync.syncNow') }}
        </button>
      </div>
      <div class="flex space-x-8">
        <button v-for="tab in tabs" :key="tab.key" class="pb-3 text-sm font-medium transition-all" :class="activeTab === tab.key ? 'text-[#8C7355] border-b-2 border-[#8C7355]' : 'text-gray-600 hover:text-[#8C7355]'" @click="switchTab(tab.key)">{{ tab.label }}</button>
      </div>
    </header>

    <div class="flex-1 p-8">
      <section v-if="activeTab === 'sync'" class="space-y-6">
        <div class="zen-card p-4 rounded-xl flex flex-wrap gap-4 items-center">
          <div class="flex items-center space-x-2">
            <span class="text-xs text-gray-600">{{ t('audience.sync.filters.channel') }}</span>
            <select v-model="filters.channel" class="bg-transparent border border-[#E5E1D8] rounded px-2 py-1 text-xs outline-none">
              <option v-for="option in channelFilterOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs text-gray-600">{{ t('audience.sync.filters.gender') }}</span>
            <select v-model="filters.gender" class="bg-transparent border border-[#E5E1D8] rounded px-2 py-1 text-xs outline-none">
              <option v-for="option in genderFilterOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs text-gray-600">{{ t('audience.sync.filters.syncTime') }}</span>
            <input v-model="filters.date" class="bg-transparent border border-[#E5E1D8] rounded px-2 py-1 text-xs outline-none" type="date" />
          </div>
          <div class="flex-1"></div>
          <button class="btn-outline px-3 py-1.5 rounded-lg text-xs" @click="openModal('batchTag')">{{ t('audience.sync.batchTag.button') }}</button>
          <button class="btn-outline px-3 py-1.5 rounded-lg text-xs" @click="openModal('batchPush')">{{ t('audience.sync.batchPush.button') }}</button>
        </div>

        <div class="zen-card rounded-xl overflow-hidden overflow-x-auto">
          <table class="w-full text-left min-w-[980px]">
            <thead>
              <tr class="bg-[#F9F8F4] border-b border-[#E5E1D8]">
                <th class="px-6 py-4"><input class="rounded" type="checkbox" :checked="allVisibleSelected" @change="toggleVisibleSelection" /></th>
                <th v-for="head in heads" :key="head" class="px-6 py-4 font-medium text-xs text-[#8C7355]">{{ head }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E5E1D8] text-xs">
              <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-[#F9F8F4] transition-colors">
                <td class="px-6 py-4"><input v-model="selectedUserIds" class="rounded" type="checkbox" :value="user.id" /></td>
                <td class="px-6 py-4 font-mono">{{ user.id }}</td>
                <td class="px-6 py-4">
                  <div class="flex items-center space-x-2">
                    <div class="w-6 h-6 rounded-full bg-[#F0EDE5] border border-[#D4C6A9] flex items-center justify-center text-[10px] text-[#8C7355]">{{ displayUserName(user).slice(0, 1) }}</div>
                    <span>{{ displayUserName(user) }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">{{ user.age }} / {{ displayGender(user.gender) }}</td>
                <td class="px-6 py-4 text-gray-600">{{ user.contact }}</td>
                <td class="px-6 py-4"><iconify-icon class="mr-1" :icon="channelIcon(user.channel)"></iconify-icon>{{ user.channel }}</td>
                <td class="px-6 py-4">{{ user.time }}</td>
                <td class="px-6 py-4"><span class="tag" :class="tagColor(user.tag)">{{ displayTag(user.tag) }}</span></td>
                <td class="px-6 py-4"><button class="text-[#8C7355] hover:underline" @click="openUserDetail(user)">{{ t('audience.sync.table.detail') }}</button></td>
              </tr>
            </tbody>
          </table>
          <div class="p-6 flex justify-between items-center text-xs text-gray-600">
            <span>{{ t('audience.sync.table.summary', { shown: filteredUsers.length, total: '1,245', selected: selectedUserIds.length }) }}</span>
            <div class="flex space-x-2"><button class="page-btn"><iconify-icon icon="ph:caret-left"></iconify-icon></button><button class="page-btn bg-[#8C7355] text-white">1</button><button class="page-btn">2</button><button class="page-btn">3</button></div>
          </div>
        </div>
      </section>

      <section v-if="activeTab === 'tag'" class="space-y-6">
        <div class="zen-card p-6 rounded-2xl">
          <div class="flex justify-between items-center mb-6">
            <h3 class="font-medium">{{ t('audience.tag.autoTitle') }}</h3>
            <button class="text-xs text-[#8C7355] flex items-center" @click="openModal('ruleConfig')"><iconify-icon class="mr-1" icon="ph:gear-light"></iconify-icon>{{ t('audience.tag.configureRules') }}</button>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div v-for="group in displayAutoTagGroups" :key="group.title" class="border border-dashed border-[#E5E1D8] p-4 rounded-xl">
              <p class="text-xs text-gray-600 mb-2">{{ group.title }}</p>
              <div class="flex flex-wrap gap-2"><span v-for="tag in group.tags" :key="tag.name" class="tag" :class="tag.color">{{ tag.name }} ({{ tag.count }})</span></div>
            </div>
          </div>
        </div>

        <div class="zen-card p-6 rounded-2xl">
          <div class="flex justify-between items-center mb-6">
            <h3 class="font-medium">{{ t('audience.tag.manualTitle') }}</h3>
            <button class="btn-primary px-4 py-1.5 rounded-lg text-xs flex items-center" @click="openModal('newTag')"><iconify-icon class="mr-1" icon="ph:plus-bold"></iconify-icon>{{ t('audience.tag.newTag.button') }}</button>
          </div>
          <div class="space-y-4">
            <div v-for="tag in displayManualTags" :key="tag.name" class="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-lg">
              <div class="flex items-center space-x-3"><span class="w-8 h-8 rounded-xl flex items-center justify-center text-white" :class="tag.dot"><iconify-icon :icon="tag.icon" width="16"></iconify-icon></span><div><div class="flex items-center gap-2"><span>{{ tag.name }}</span><span class="text-[10px] text-gray-600">{{ tag.type }}</span></div><span class="text-[10px] text-gray-600">{{ t('audience.tag.linkedCount', { count: tag.count }) }}</span></div></div>
              <div class="flex space-x-2 text-xs"><button class="text-gray-600 hover:text-[#8C7355]" @click="editTag(tag.name)">{{ t('common.edit') }}</button><button class="text-gray-600 hover:text-red-500" @click="deleteTag(tag.name)">{{ t('common.delete') }}</button></div>
            </div>
          </div>
        </div>
      </section>

      <section v-if="activeTab === 'push'" class="space-y-6">
        <div v-if="pushMode === 'list'" class="space-y-6">
          <div class="flex justify-between items-center mb-4">
            <div class="flex items-center space-x-6">
              <h3 class="text-lg font-medium">{{ t('audience.push.title') }}</h3>
              <div class="flex border-b border-[#E5E1D8]">
                <button v-for="subtab in pushSubtabs" :key="subtab.key" class="px-4 py-2 text-sm font-medium border-b-2" :class="pushSubtab === subtab.key ? 'border-[#8C7355] text-[#8C7355]' : 'border-transparent text-gray-600 hover:text-[#8C7355]'" @click="pushSubtab = subtab.key">{{ subtab.label }}</button>
              </div>
            </div>
            <button v-if="pushSubtab === 'history'" class="btn-primary px-4 py-2 rounded-lg flex items-center text-xs" @click="pushMode = 'create'"><iconify-icon class="mr-2" icon="ph:plus-light" width="18"></iconify-icon>{{ t('audience.push.newTask') }}</button>
          </div>

          <div v-if="pushSubtab === 'history'" class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6"><div v-for="metric in displayPushMetrics" :key="metric.label" class="zen-card p-6 rounded-2xl"><p class="text-[10px] text-gray-600 mb-1 uppercase tracking-wider">{{ metric.label }}</p><p class="text-2xl font-light text-[#8C7355]">{{ metric.value }}</p></div></div>
            <div class="zen-card rounded-xl overflow-hidden overflow-x-auto">
              <div class="p-6 border-b border-[#E5E1D8] flex justify-between items-center"><h3 class="font-medium">{{ t('audience.push.history.title') }}</h3><button class="text-xs text-[#8C7355]">{{ t('audience.push.history.fullLog') }}</button></div>
              <table class="w-full text-left min-w-[840px]"><thead class="bg-[#F9F8F4] border-b border-[#E5E1D8]"><tr class="text-xs text-[#8C7355]"><th class="px-6 py-4">{{ t('audience.push.history.table.title') }}</th><th class="px-6 py-4">{{ t('audience.push.history.table.type') }}</th><th class="px-6 py-4">{{ t('audience.push.history.table.time') }}</th><th class="px-6 py-4 text-center">{{ t('audience.push.history.table.people') }}</th><th class="px-6 py-4 text-center">{{ t('audience.push.history.table.interactions') }}</th><th class="px-6 py-4">{{ t('audience.push.history.table.status') }}</th></tr></thead><tbody class="divide-y divide-[#E5E1D8] text-xs"><tr v-for="task in displayPushTasks" :key="task.title"><td class="px-6 py-4 font-medium text-gray-700">{{ task.title }}</td><td class="px-6 py-4">{{ task.type }}</td><td class="px-6 py-4">{{ task.time }}</td><td class="px-6 py-4 text-center">{{ task.people }}</td><td class="px-6 py-4 text-center">{{ task.read }} / {{ task.click }}</td><td class="px-6 py-4 text-green-500 font-medium"><iconify-icon class="mr-1" icon="ph:check-circle-fill"></iconify-icon>{{ task.status }}</td></tr></tbody></table>
            </div>
          </div>

          <div v-else class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-5 gap-4"><div v-for="metric in displayConfigMetrics" :key="metric.label" class="zen-card p-4 rounded-xl" :class="metric.border"><p class="text-[10px] text-gray-600 mb-1 uppercase tracking-wider">{{ metric.label }}</p><p class="text-xl font-bold" :class="metric.text">{{ metric.value }}</p></div></div>
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div class="relative flex-1 max-w-sm"><iconify-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" icon="ph:magnifying-glass-light"></iconify-icon><input v-model="configSearch" class="w-full bg-white border border-[#E5E1D8] rounded-lg pl-10 pr-4 py-2 text-xs outline-none focus:border-[#8C7355]" :placeholder="t('audience.push.config.searchPlaceholder')" /></div>
              <select v-model="configStatus" class="bg-white border border-[#E5E1D8] rounded-lg px-3 py-2 text-xs outline-none text-gray-600"><option v-for="option in configStatusOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select>
              <button class="btn-primary px-4 py-2 rounded-lg flex items-center text-xs" @click="pushMode = 'auto'"><iconify-icon class="mr-2" icon="ph:plus-bold" width="18"></iconify-icon>{{ t('audience.push.config.newAutomation') }}</button>
            </div>
            <div v-if="selectedConfigIds.length" class="flex items-center justify-between bg-[#F0EDE5] p-3 rounded-lg border border-[#D4C6A9]"><div class="flex items-center space-x-4"><span class="text-xs font-medium text-[#8C7355]">{{ t('audience.push.config.selected', { count: selectedConfigIds.length }) }}</span><button class="mini-action" @click="batchConfigStatus(true)">{{ t('audience.push.config.batchEnable') }}</button><button class="mini-action" @click="batchConfigStatus(false)">{{ t('audience.push.config.batchDisable') }}</button><button class="mini-danger" @click="batchDeleteConfig">{{ t('audience.push.config.batchDelete') }}</button></div><button class="text-xs text-gray-600" @click="selectedConfigIds = []">{{ t('common.cancel') }}</button></div>
            <div class="zen-card rounded-xl overflow-hidden overflow-x-auto"><table class="w-full text-left min-w-[980px]"><thead class="bg-[#F9F8F4] border-b border-[#E5E1D8]"><tr class="text-xs text-[#8C7355] uppercase tracking-wider"><th class="px-6 py-4 w-10"><input class="rounded" type="checkbox" :checked="allConfigsSelected" @change="toggleAllConfigs" /></th><th class="px-6 py-4">{{ t('audience.push.config.table.name') }}</th><th class="px-6 py-4">{{ t('audience.push.config.table.trigger') }}</th><th class="px-6 py-4">{{ t('audience.push.config.table.action') }}</th><th class="px-6 py-4">{{ t('audience.push.config.table.status') }}</th><th class="px-6 py-4">{{ t('audience.push.config.table.createdAt') }}</th><th class="px-6 py-4 text-right">{{ t('audience.push.config.table.actions') }}</th></tr></thead><tbody class="divide-y divide-[#E5E1D8] text-xs"><tr v-for="config in filteredConfigs" :key="config.id" class="hover:bg-[#FDFBF7]"><td class="px-6 py-4"><input v-model="selectedConfigIds" class="rounded" type="checkbox" :value="config.id" /></td><td class="px-6 py-4"><div class="flex flex-col"><span class="font-bold text-gray-700">{{ config.name }}</span><span class="text-[10px] text-gray-600">{{ config.desc }}</span></div></td><td class="px-6 py-4"><span class="px-2 py-1 rounded text-[10px]" :class="config.triggerColor">{{ config.trigger }}</span></td><td class="px-6 py-4"><iconify-icon class="mr-1" :icon="config.actionIcon"></iconify-icon>{{ config.action }}</td><td class="px-6 py-4"><button class="text-[10px] font-medium" :class="config.enabled ? 'text-green-600' : 'text-gray-600'" @click="toggleConfigEnabled(config.id)">{{ config.enabled ? t('audience.push.config.enabled') : t('audience.push.config.disabled') }}</button></td><td class="px-6 py-4 text-gray-500">{{ config.createdAt }}</td><td class="px-6 py-4 text-right"><div class="flex items-center justify-end space-x-2"><button class="mini-action px-2 py-1 rounded-lg bg-[#F0EDE5]" @click="toggleConfigEnabled(config.id)">{{ config.enabled ? t('audience.push.config.disable') : t('audience.push.config.enable') }}</button><button class="mini-action px-2 py-1 rounded-lg bg-[#F0EDE5]" @click="editConfig(config.id)">{{ t('common.edit') }}</button><button class="icon-btn" @click="testConfig(config.name)" :title="t('audience.push.config.test')"><iconify-icon icon="ph:play-light" width="16"></iconify-icon></button><button class="icon-btn" @click="copyConfig(config.id)" :title="t('audience.push.config.copy')"><iconify-icon icon="ph:copy-light" width="16"></iconify-icon></button><button class="icon-btn hover:text-red-500" @click="deleteConfig(config.id)" :title="t('common.delete')"><iconify-icon icon="ph:trash-light" width="16"></iconify-icon></button></div></td></tr></tbody></table></div>
          </div>
        </div>

        <div v-else-if="pushMode === 'create'" class="space-y-6">
          <div class="flex items-center space-x-4 mb-6"><button class="back-btn" @click="pushMode = 'list'"><iconify-icon icon="ph:arrow-left-light" width="20"></iconify-icon></button><div><h2 class="text-xl font-medium">{{ t('audience.push.create.title') }}</h2><p class="text-xs text-gray-600 mt-1">{{ t('audience.push.create.subtitle') }}</p></div></div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-6">
              <div class="zen-card p-8 rounded-2xl"><h3 class="font-medium mb-6 flex items-center"><iconify-icon class="mr-2 text-[#8C7355]" icon="ph:pencil-line-light"></iconify-icon>{{ t('audience.push.create.editorTitle') }}</h3><div class="space-y-6"><div><label class="form-label">{{ t('audience.push.create.fields.title') }}</label><input v-model="pushDraft.title" class="form-input" :placeholder="t('audience.push.create.placeholders.title')" /></div><div><label class="form-label">{{ t('audience.push.create.fields.content') }}</label><textarea v-model="pushDraft.content" class="form-input resize-none" :placeholder="t('audience.push.create.placeholders.content')" rows="10"></textarea><p class="text-right text-[10px] text-gray-300 mt-1">{{ t('audience.push.create.contentCount', { count: pushDraft.content.length, max: 5000 }) }}</p></div><div><label class="form-label">{{ t('audience.push.create.fields.link') }}</label><input v-model="pushDraft.link" class="form-input" placeholder="https://..." /></div></div></div>
              <div class="zen-card p-8 rounded-2xl border-[#D4C6A9] bg-gradient-to-br from-white to-[#FDFBF7]"><div class="flex justify-between items-center mb-6"><h3 class="font-medium flex items-center text-[#8C7355]"><iconify-icon class="mr-2" icon="ph:sparkle-light"></iconify-icon>{{ t('audience.push.create.aiTitle') }}</h3><button class="text-[#8C7355]" @click="pushDraft.ai = !pushDraft.ai"><iconify-icon :icon="pushDraft.ai ? 'ph:toggle-right-fill' : 'ph:toggle-left-light'" width="28"></iconify-icon></button></div><div class="grid grid-cols-1 md:grid-cols-3 gap-6"><div v-for="item in aiPushOptions" :key="item.title" class="p-4 bg-white border border-[#F0EDE5] rounded-xl hover:border-[#8C7355] cursor-pointer"><iconify-icon class="text-[#8C7355] mb-2" :icon="item.icon" width="24"></iconify-icon><p class="text-xs font-bold mb-1">{{ item.title }}</p><p class="text-[10px] text-gray-600 leading-relaxed">{{ item.desc }}</p></div></div></div>
            </div>
            <div class="space-y-6"><div class="zen-card p-6 rounded-2xl"><h3 class="text-sm font-medium mb-6">{{ t('audience.push.create.sendSettings.title') }}</h3><div class="space-y-6"><div><label class="form-label">{{ t('audience.push.create.sendSettings.time') }}</label><label v-for="mode in pushTimeModes" :key="mode.value" class="flex items-center space-x-2 cursor-pointer text-xs mb-3"><input v-model="pushDraft.timeMode" class="text-[#8C7355]" name="push-time" type="radio" :value="mode.value" /><span>{{ mode.label }}</span></label></div><div class="pt-4 border-t border-[#E5E1D8]"><div class="flex justify-between items-center text-xs mb-4"><span class="text-gray-600">{{ t('audience.push.create.sendSettings.estimatedAudience') }}</span><span class="font-bold text-[#8C7355]">{{ t('audience.push.create.sendSettings.estimatedAudienceValue') }}</span></div><button class="w-full btn-primary py-3 rounded-xl font-medium" @click="openModal('confirmPush')">{{ t('audience.push.create.confirm.button') }}</button><button class="w-full btn-outline py-3 rounded-xl text-xs mt-3" @click="pushMode = 'list'">{{ t('audience.push.create.cancel') }}</button></div></div></div><div class="zen-card p-6 rounded-2xl bg-[#F0EDE5]/30"><h3 class="text-sm font-medium mb-4 flex items-center"><iconify-icon class="mr-2" icon="ph:eye-light"></iconify-icon>{{ t('audience.push.create.preview.title') }}</h3><div class="bg-white rounded-2xl p-4 shadow-sm border border-[#E5E1D8] max-w-[240px] mx-auto"><div class="flex items-center space-x-2 mb-2"><div class="w-5 h-5 bg-[#8C7355] rounded-md flex items-center justify-center"><iconify-icon class="text-white" icon="ri:lotus-fill" width="12"></iconify-icon></div><span class="text-[10px] font-bold">ZENDREAM</span><span class="text-[8px] text-gray-600 ml-auto">{{ t('audience.push.create.preview.now') }}</span></div><p class="text-[11px] font-bold mb-0.5 truncate">{{ pushDraft.title || t('audience.push.create.preview.titlePlaceholder') }}</p><p class="text-[10px] text-gray-600 line-clamp-2 leading-relaxed">{{ pushDraft.content || t('audience.push.create.preview.contentPlaceholder') }}</p></div></div></div>
          </div>
        </div>

        <div v-else class="-m-8 min-h-[calc(100vh-12rem)] bg-[#F9F8F4] flex flex-col">
          <div class="h-16 border-b border-[#E5E1D8] bg-white flex items-center justify-between px-8 shrink-0">
            <div class="flex items-center space-x-4"><button class="p-2 hover:bg-[#F9F8F4] rounded-full text-gray-600 transition-colors" @click="cancelAutoConfig"><iconify-icon icon="ph:arrow-left-light" width="20"></iconify-icon></button><h2 class="text-base font-medium">{{ autoConfigTitle }}</h2></div>
            <div class="flex items-center space-x-4"><div class="flex items-center bg-[#F0EDE5] rounded-lg p-1"><button class="px-3 py-1 text-xs rounded transition-all" :class="autoMode === 'easy' ? 'bg-white shadow-sm text-[#8C7355] font-medium' : 'text-gray-500'" @click="autoMode = 'easy'">{{ t('audience.automation.easyMode') }}</button><button class="px-3 py-1 text-xs rounded transition-all" :class="autoMode === 'pro' ? 'bg-white shadow-sm text-[#8C7355] font-medium' : 'text-gray-500'" @click="autoMode = 'pro'">{{ t('audience.automation.proMode') }}</button></div><button class="text-xs text-gray-500 hover:text-[#8C7355]" @click="saveAutoDraft">{{ t('audience.automation.saveDraft') }}</button><button class="btn-primary px-6 py-2 rounded-lg text-xs font-medium" @click="finishAutoConfig">{{ t('audience.automation.saveAndEnable') }}</button></div>
          </div>
          <div class="flex-1 overflow-y-auto p-8 no-scrollbar"><div class="max-w-4xl mx-auto space-y-8">
            <div class="flex items-center justify-between mb-12 relative px-4"><div class="absolute top-4 left-0 w-full h-px bg-[#E5E1D8]"></div><button v-for="step in autoSteps" :key="step.id" class="relative flex flex-col items-center space-y-2 group" @click="autoStep = step.id"><div class="w-8 h-8 rounded-full flex items-center justify-center transition-all ring-4 ring-[#F9F8F4]" :class="autoStep === step.id ? 'bg-[#8C7355] text-white' : 'bg-white border border-[#E5E1D8] text-gray-600'">{{ step.id }}</div><span class="text-xs font-medium" :class="autoStep === step.id ? 'text-[#8C7355]' : 'text-gray-600'">{{ step.label }}</span></button></div>
            <div v-if="autoStep === 1" class="space-y-4"><div class="flex items-center justify-between"><h3 class="text-sm font-bold text-[#8C7355] uppercase tracking-widest flex items-center"><iconify-icon class="mr-2" icon="ph:magic-wand-light" width="18"></iconify-icon>{{ t('audience.automation.templateSelector.title') }}</h3><button class="text-[10px] text-gray-600 hover:text-[#8C7355]">{{ t('audience.automation.templateSelector.more') }}</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-4"><button v-for="template in autoTemplatePresets" :key="template.key" class="zen-card p-4 rounded-xl text-left cursor-pointer hover:border-[#8C7355] group" @click="applyAutoTemplate(template.key)"><div class="w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform" :class="template.color"><iconify-icon :icon="template.icon" width="24"></iconify-icon></div><h4 class="text-xs font-bold mb-1">{{ template.title }}</h4><p class="text-[10px] text-gray-600 leading-relaxed">{{ template.desc }}</p></button></div></div>
            <div class="zen-card rounded-2xl p-8 min-h-[500px] flex flex-col">
              <div v-if="autoStep === 1" class="space-y-6"><div><label class="auto-label">{{ t('audience.automation.fields.name') }} <span class="text-red-500">*</span></label><input v-model="autoDraft.name" class="auto-input" :placeholder="t('audience.automation.placeholders.name')" /></div><div><label class="auto-label">{{ t('audience.automation.fields.desc') }}</label><textarea v-model="autoDraft.desc" class="auto-input resize-none" :placeholder="t('audience.automation.placeholders.desc')" rows="3"></textarea></div><div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div><label class="auto-label">{{ t('audience.automation.fields.priority') }}</label><div class="flex items-center space-x-3"><button v-for="priority in priorities" :key="priority.value" class="flex-1 text-center py-2 rounded-lg border text-xs cursor-pointer" :class="autoDraft.priority === priority.value ? 'bg-[#F0EDE5] border-[#8C7355] text-[#8C7355]' : 'border-[#E5E1D8] text-gray-500'" @click="autoDraft.priority = priority.value">{{ priority.label }}</button></div></div><div><label class="auto-label">{{ t('audience.automation.fields.initialStatus') }}</label><label class="relative inline-flex items-center h-10 cursor-pointer"><input v-model="autoDraft.initialEnabled" class="sr-only peer" type="checkbox" /><div class="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[10px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8C7355]"></div><span class="ml-3 text-xs text-gray-500">{{ t('audience.automation.fields.enableImmediately') }}</span></label></div></div></div>
              <div v-else-if="autoStep === 2" class="space-y-8"><div class="grid grid-cols-1 md:grid-cols-2 gap-8"><div class="space-y-6"><div><label class="auto-label mb-4">{{ t('audience.push.auto.trigger.time.title') }}</label><div class="space-y-3"><label v-for="option in triggerTimeOptions" :key="option.title" class="flex items-center p-3 border rounded-xl cursor-pointer" :class="autoDraft.triggerTime === option.title ? 'border-[#8C7355] bg-[#FDFBF7]' : 'border-[#E5E1D8]'"><input v-model="autoDraft.triggerTime" class="text-[#8C7355] mr-3" name="trigger-time" type="radio" :value="option.title" /><div class="flex-1"><p class="text-xs font-bold">{{ option.label }}</p><p class="text-[10px] text-gray-600">{{ option.desc }}</p></div></label></div></div><div><label class="auto-label mb-4">{{ t('audience.push.auto.trigger.event.title') }}</label><div class="flex flex-wrap gap-2"><button v-for="event in triggerEvents" :key="event.value" class="px-4 py-2 border rounded-full text-xs transition-all" :class="autoDraft.events.includes(event.value) ? 'bg-[#8C7355] text-white border-[#8C7355]' : 'border-[#E5E1D8] hover:border-[#8C7355]'" @click="toggleAutoEvent(event.value)">{{ event.label }}</button></div></div></div><div class="space-y-6"><div><label class="auto-label mb-4">{{ t('audience.push.auto.trigger.behavior.title') }}</label><div class="space-y-3"><div v-for="behavior in autoBehaviors" :key="behavior.name" class="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8]"><span class="text-xs">{{ behavior.name }}</span><div class="flex items-center space-x-2"><span class="text-[10px] text-gray-600 font-serif italic">{{ behavior.source }}</span><iconify-icon class="text-gray-600" icon="ph:gear-light"></iconify-icon></div></div><button class="w-full py-2 border border-dashed border-[#D4C6A9] rounded-xl text-[10px] text-[#8C7355] hover:bg-[#F0EDE5] transition-all">{{ t('audience.automation.trigger.addBehaviorCondition') }}</button></div></div><div><label class="auto-label mb-4">{{ t('audience.automation.trigger.contentTitle') }}</label><div class="p-4 border border-[#E5E1D8] rounded-xl space-y-4"><div><p class="text-[10px] text-gray-600 mb-2">{{ t('audience.automation.trigger.keywordLabel') }}</p><input v-model="autoDraft.keywords" class="w-full bg-white border border-[#E5E1D8] rounded-lg px-3 py-2 text-xs outline-none" :placeholder="t('audience.automation.trigger.keywordPlaceholder')" /></div><div class="flex items-center justify-between"><span class="text-[10px] text-gray-600">{{ t('audience.automation.trigger.sentimentLabel') }}</span><select v-model="autoDraft.sentiment" class="bg-white border border-[#E5E1D8] rounded px-2 py-1 text-[10px] outline-none"><option v-for="option in autoSentimentOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></div></div></div></div></div></div>
              <div v-else-if="autoStep === 3" class="space-y-8"><div class="grid grid-cols-1 md:grid-cols-2 gap-8"><div class="space-y-6"><div><label class="auto-label mb-3">{{ t('audience.automation.actions.contentConfig') }}</label><div class="flex border border-[#E5E1D8] rounded-xl overflow-hidden mb-3"><button v-for="mode in actionModes" :key="mode.value" class="flex-1 py-2 text-xs font-medium border-l first:border-l-0 border-[#E5E1D8]" :class="autoDraft.actionMode === mode.value ? 'bg-[#8C7355] text-white' : 'bg-white text-gray-500'" @click="autoDraft.actionMode = mode.value">{{ mode.label }}</button></div><div class="p-4 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8] h-48 flex flex-col"><div class="flex-1 overflow-y-auto space-y-2 no-scrollbar"><button v-for="template in templates" :key="template" class="w-full p-3 bg-white border rounded-lg border-l-4 text-left" :class="autoDraft.template === template ? 'border-[#8C7355] border-l-[#8C7355]' : 'border-[#E5E1D8] border-l-[#D4C6A9]'" @click="autoDraft.template = template"><p class="text-[10px] font-bold">{{ template }}</p><p class="text-[10px] text-gray-600 mt-1">{{ t('audience.automation.actions.templateDescription') }}</p></button></div><button class="mt-2 text-[10px] text-center text-[#8C7355] hover:underline">{{ t('audience.automation.actions.previewFullContent') }}</button></div></div><div><label class="auto-label mb-3">{{ t('audience.automation.actions.channel') }}</label><div class="grid grid-cols-3 gap-2"><button v-for="channel in channelNames.slice(0, 5)" :key="channel" class="flex items-center space-x-2 px-3 py-2 border rounded-xl" :class="autoDraft.channels.includes(channel) ? 'border-[#8C7355] bg-[#FDFBF7]' : 'border-[#E5E1D8]'" @click="toggleAutoChannel(channel)"><iconify-icon :icon="channelIcon(channel)" width="16"></iconify-icon><span class="text-[10px]">{{ channel }}</span></button></div></div></div><div class="space-y-6"><div><label class="auto-label mb-3">{{ t('audience.automation.actions.executionTiming') }}</label><select v-model="autoDraft.executionTiming" class="auto-input text-xs mb-3"><option v-for="option in autoExecutionTimingOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select><p class="text-[10px] text-gray-600 px-1 italic">{{ t('audience.automation.actions.executionTimingHint') }}</p></div><div><label class="auto-label mb-3">{{ t('audience.automation.actions.audienceFilter') }}</label><div class="p-4 border border-[#E5E1D8] rounded-xl space-y-3"><div class="flex items-center justify-between"><span class="text-[10px] text-gray-500">{{ t('audience.automation.actions.dynamicFilter') }}</span><button class="text-[10px] text-[#8C7355] font-bold">{{ t('audience.automation.actions.configureFilter') }}</button></div><div class="flex flex-wrap gap-1.5"><span class="px-2 py-0.5 bg-[#F0EDE5] text-[10px] rounded text-[#8C7355]">{{ t('audience.automation.actions.tagFilter') }}</span><span class="px-2 py-0.5 bg-[#F0EDE5] text-[10px] rounded text-[#8C7355]">{{ t('audience.automation.actions.regionFilter') }}</span></div><div class="pt-3 border-t border-dashed border-[#E5E1D8] flex justify-between items-center"><span class="text-[10px] text-gray-600">{{ t('audience.automation.actions.estimatedCoverage') }}<span class="text-gray-700 font-bold">4,200+</span> {{ t('audience.automation.actions.peopleUnit') }}</span><button class="text-[10px] text-blue-500">{{ t('audience.automation.actions.simulateCoverage') }}</button></div></div></div></div></div></div>
              <div v-else class="space-y-8"><div class="grid grid-cols-1 md:grid-cols-2 gap-8"><div class="space-y-6"><div><label class="auto-label mb-3">{{ t('audience.automation.advanced.frequencyTitle') }}</label><div class="space-y-4"><div class="flex items-center justify-between"><span class="text-xs">{{ t('audience.automation.advanced.triggerLimit') }}</span><div class="flex items-center border border-[#E5E1D8] rounded-lg overflow-hidden"><input v-model="autoDraft.userLimit" class="w-12 text-center py-1 text-xs outline-none" type="number" /><span class="px-2 py-1 bg-[#F9F8F4] text-[10px] border-l border-[#E5E1D8]">{{ t('audience.automation.advanced.triggerLimitUnit') }}</span></div></div><div class="flex items-center justify-between"><span class="text-xs">{{ t('audience.automation.advanced.cooldown') }}</span><div class="flex items-center border border-[#E5E1D8] rounded-lg overflow-hidden"><input v-model="autoDraft.cooldown" class="w-12 text-center py-1 text-xs outline-none" type="number" /><span class="px-2 py-1 bg-[#F9F8F4] text-[10px] border-l border-[#E5E1D8]">{{ t('audience.automation.advanced.cooldownUnit') }}</span></div></div></div></div><div><label class="auto-label mb-3">{{ t('audience.automation.advanced.activeWindow') }}</label><div class="p-4 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8] space-y-4"><div class="flex items-center space-x-4"><div class="flex-1"><p class="text-[10px] text-gray-600 mb-1">{{ t('audience.automation.advanced.startDate') }}</p><input v-model="autoDraft.start" class="w-full bg-white border border-[#E5E1D8] rounded p-2 text-xs outline-none" type="date" /></div><div class="flex-1"><p class="text-[10px] text-gray-600 mb-1">{{ t('audience.automation.advanced.endDate') }}</p><input v-model="autoDraft.end" class="w-full bg-white border border-[#E5E1D8] rounded p-2 text-xs outline-none" type="date" /></div></div><div class="flex items-center justify-between"><span class="text-[10px] text-gray-500">{{ t('audience.automation.advanced.quietHours') }}</span><span class="text-[10px] font-bold">22:00 - 06:00</span></div></div></div></div><div class="space-y-6"><div><label class="auto-label mb-3">{{ t('audience.automation.advanced.testingTitle') }}</label><div class="zen-card p-5 rounded-xl border-dashed space-y-4"><button class="w-full py-3 bg-[#F0EDE5] rounded-xl text-xs font-bold text-[#8C7355] flex items-center justify-center space-x-2 hover:bg-[#E5E1D8] transition-all" @click="testConfig(autoDraft.name || t('audience.push.auto.defaultConfigName'))"><iconify-icon icon="ph:play-circle-light" width="20"></iconify-icon><span>{{ t('audience.automation.advanced.simulateTest') }}</span></button><div class="grid grid-cols-2 gap-4"><div class="text-center"><p class="text-[10px] text-gray-600 uppercase tracking-tighter">{{ t('audience.automation.advanced.predictedConversion') }}</p><p class="text-lg font-bold text-[#8C7355]">15.4%</p></div><div class="text-center"><p class="text-[10px] text-gray-600 uppercase tracking-tighter">{{ t('audience.automation.advanced.predictedComplaint') }}</p><p class="text-lg font-bold text-green-600">&lt;0.01%</p></div></div><div class="p-3 bg-blue-50 border border-blue-100 rounded-lg"><p class="text-[9px] text-blue-700 leading-tight">{{ t('audience.automation.advanced.aiRecommendation') }}</p></div></div></div></div></div></div>
              <div class="mt-auto pt-8 border-t border-[#E5E1D8] flex items-center justify-between"><button class="btn-outline px-6 py-2 rounded-lg text-xs font-medium" :class="autoStep === 1 ? 'invisible' : ''" @click="autoStep--">{{ t('audience.automation.common.previous') }}</button><div class="flex items-center space-x-3"><span class="text-[10px] text-gray-600">{{ t('audience.automation.common.completeHint') }}</span><button v-if="autoStep < 4" class="btn-primary px-8 py-2 rounded-lg text-xs font-medium" @click="autoStep++">{{ t('audience.automation.common.next') }}</button><button v-else class="btn-primary px-8 py-2 rounded-lg text-xs font-medium" @click="finishAutoConfig">{{ t('audience.automation.common.completePreview') }}</button></div></div>
            </div>
          </div></div>
        </div>
      </section>

      <section v-if="activeTab === 'bot'" class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div class="space-y-6"><div class="zen-card p-6 rounded-2xl"><div class="flex items-center space-x-3 mb-6"><div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600"><iconify-icon icon="ph:robot-light" width="28"></iconify-icon></div><div><h3 class="font-medium">{{ t('audience.bot.title') }}</h3><p class="text-[10px] text-green-500 flex items-center"><span class="w-1.5 h-1.5 rounded-full bg-green-500 mr-1"></span>{{ botConfig.running ? t('audience.bot.status.running') : t('audience.bot.status.paused') }}</p></div></div><div class="space-y-4"><div v-for="metric in displayBotMetrics" :key="metric.label" class="flex justify-between items-center text-xs"><span class="text-gray-600">{{ metric.label }}</span><span class="font-bold" :class="metric.color">{{ metric.value }}</span></div><button class="w-full py-2 rounded-lg text-xs mt-4" :class="botConfig.running ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'" @click="toggleBotRunning">{{ botConfig.running ? t('audience.bot.actions.stop') : t('audience.bot.actions.restart') }}</button></div></div></div>
        <div class="lg:col-span-3 space-y-8"><div class="zen-card p-6 rounded-2xl"><div class="flex justify-between items-center mb-6"><h3 class="font-medium">{{ t('audience.bot.autoReply.title') }}</h3><button class="text-xs text-[#8C7355]" @click="openReplyRuleModal">{{ t('audience.bot.autoReply.addRule') }}</button></div><div class="space-y-4"><div v-for="rule in displayReplyRules" :key="rule.id" class="flex items-center justify-between p-4 bg-[#F9F8F4] rounded-xl"><div><div class="flex items-center space-x-2 mb-1"><span class="font-medium">{{ t('audience.bot.autoReply.keywordPrefix') }}{{ rule.keywords }}</span><span class="text-[10px] bg-white border border-[#E5E1D8] px-2 py-0.5 rounded">{{ rule.match }}</span></div><p class="text-xs text-gray-600 italic">{{ t('audience.bot.autoReply.replyPrefix') }}{{ rule.reply }}</p></div><button class="text-[#8C7355]" @click="toggleReplyRule(rule.id)"><iconify-icon :icon="rule.enabled ? 'ph:toggle-right-fill' : 'ph:toggle-left-light'" width="32"></iconify-icon></button></div></div></div><div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div class="zen-card p-6 rounded-2xl"><h3 class="font-medium mb-4">{{ t('audience.bot.autoLike.title') }}</h3><div class="space-y-4"><div class="flex items-center justify-between"><span class="text-xs">{{ t('audience.bot.autoLike.toggle') }}</span><button class="text-[#8C7355]" @click="toggleBotAutoLike"><iconify-icon :icon="botConfig.autoLike ? 'ph:toggle-right-fill' : 'ph:toggle-left-light'" width="28"></iconify-icon></button></div><div class="text-xs space-y-2"><p class="text-gray-600">{{ t('audience.bot.autoLike.interval') }}</p><div class="flex items-center space-x-2"><input v-model="botConfig.likeMin" class="w-16 bg-[#F9F8F4] border rounded p-1" type="number" /><span>{{ t('audience.bot.autoLike.to') }}</span><input v-model="botConfig.likeMax" class="w-16 bg-[#F9F8F4] border rounded p-1" type="number" /><span>{{ t('audience.bot.autoLike.seconds') }}</span></div></div><p class="text-[10px] text-gray-300">{{ t('audience.bot.autoLike.scope') }}</p></div></div><div class="zen-card p-6 rounded-2xl"><h3 class="font-medium mb-4">{{ t('audience.bot.autoFollow.title') }}</h3><div class="space-y-4"><div class="flex items-center justify-between"><span class="text-xs">{{ t('audience.bot.autoFollow.toggle') }}</span><button class="text-[#8C7355]" @click="toggleBotAutoFollow"><iconify-icon :icon="botConfig.autoFollow ? 'ph:toggle-right-fill' : 'ph:toggle-left-light'" width="28"></iconify-icon></button></div><div class="text-xs space-y-2"><p class="text-gray-600">{{ t('audience.bot.autoFollow.condition') }}</p><select v-model="botConfig.followCondition" class="w-full bg-[#F9F8F4] border rounded p-2 outline-none"><option v-for="option in botFollowConditionOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></div><p class="text-[10px] text-gray-300">{{ t('audience.bot.autoFollow.target') }}</p></div></div></div><button class="w-full py-3 btn-primary rounded-xl text-sm font-medium" @click="saveBotSettings">{{ t('audience.bot.actions.saveConfig') }}</button></div>
      </section>
    </div>

    <div v-if="modal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div class="zen-card w-full rounded-2xl overflow-hidden" :class="modalWidth">
        <div class="p-6 border-b border-[#E5E1D8] flex justify-between items-center bg-[#F9F8F4]"><div><h3 class="font-bold text-lg text-[#8C7355]">{{ modalTitle }}</h3><p v-if="modalSubtitle" class="text-[10px] text-gray-600 mt-0.5">{{ modalSubtitle }}</p></div><button class="text-gray-600 hover:text-gray-600" @click="closeModal"><iconify-icon icon="ph:x" width="24"></iconify-icon></button></div>
        <div class="p-6 max-h-[78vh] overflow-y-auto no-scrollbar">
          <div v-if="modal === 'userDetail' && selectedUser" class="space-y-8"><div class="grid grid-cols-1 md:grid-cols-2 gap-8"><div class="space-y-4"><div class="flex items-center space-x-4"><div class="w-16 h-16 rounded-full bg-[#F0EDE5] flex items-center justify-center text-xl text-[#8C7355] font-bold">{{ displayUserName(selectedUser).slice(0, 1) }}</div><div><h4 class="text-xl font-bold">{{ displayUserName(selectedUser) }}</h4><p class="text-xs text-gray-600">ID: {{ selectedUser.id }}</p></div></div><div class="space-y-2 text-xs"><p class="flex justify-between border-b border-gray-50 py-1"><span class="text-gray-600">{{ t('audience.sync.detail.fields.ageGender') }}</span><span>{{ t('audience.sync.detail.fields.ageGenderValue', { age: selectedUser.age, gender: displayGender(selectedUser.gender) }) }}</span></p><p class="flex justify-between border-b border-gray-50 py-1"><span class="text-gray-600">{{ t('audience.sync.detail.fields.contact') }}</span><span>{{ selectedUser.contact }}</span></p><p class="flex justify-between border-b border-gray-50 py-1"><span class="text-gray-600">{{ t('audience.sync.detail.fields.channel') }}</span><span>{{ selectedUser.channel }}</span></p><p class="flex justify-between py-1"><span class="text-gray-600">{{ t('audience.sync.detail.fields.syncTime') }}</span><span>{{ selectedUser.time }}</span></p></div></div><div class="space-y-4"><h5 class="text-xs font-bold text-[#8C7355] uppercase tracking-wider">{{ t('audience.sync.detail.fields.userTags') }}</h5><div class="flex flex-wrap gap-2"><span v-for="tag in selectedUser.tags" :key="tag" class="tag" :class="tagColor(tag)">{{ displayTag(tag) }}</span></div><div class="p-4 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8]"><p class="text-[10px] text-gray-600 mb-2 font-medium">{{ t('audience.sync.detail.fields.note') }}</p><p class="text-xs italic leading-relaxed">{{ selectedUser.note }}</p></div></div></div><div><h5 class="text-xs font-bold text-[#8C7355] mb-4 uppercase tracking-wider">{{ t('audience.sync.detail.fields.history') }}</h5><div class="space-y-4 border-l-2 border-[#F0EDE5] ml-2 pl-6"><div v-for="event in selectedUser.history" :key="event.text" class="relative"><span class="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-[#8C7355]"></span><p class="text-xs font-medium">{{ event.text }}</p><p class="text-[10px] text-gray-600 mt-1">{{ event.time }}</p></div></div></div><div class="p-4 bg-[#F9F8F4] rounded-xl border border-[#E5E1D8]"><label class="form-label">{{ t('audience.sync.detail.fields.privateMessage') }}</label><textarea v-model="privateMessage" class="form-input resize-none" rows="3"></textarea></div><div class="flex justify-end space-x-3"><button class="btn-outline px-6 py-2 rounded-lg text-xs" @click="closeModal">{{ t('audience.sync.detail.actions.close') }}</button><button class="btn-primary px-6 py-2 rounded-lg text-xs" @click="sendPrivateMessage">{{ t('audience.sync.detail.actions.sendPrivateMessage') }}</button></div></div>
          <div v-else-if="modal === 'batchTag'" class="space-y-8">
            <div class="flex items-center justify-between gap-4">
              <p class="text-[1.05rem] text-[#8D7A61]">{{ t('audience.sync.batchTag.selectedCount', { count: selectedAudienceCount }) }}</p>
              <div class="flex items-center gap-3">
                <button class="px-5 py-3 rounded-xl border border-[#B99266] text-[#9A7750] text-sm hover:bg-[#FBF7F1]" @click="exportBatchTags">
                  <iconify-icon class="mr-1" icon="ph:download-simple-light" width="16"></iconify-icon>{{ t('audience.sync.batchTag.exportAudience') }}
                </button>
                <label class="px-5 py-3 rounded-xl border border-[#E6E1D8] text-gray-500 text-sm hover:bg-[#FAF8F2] cursor-pointer">
                  {{ t('audience.sync.batchTag.importAudience') }}
                  <input class="hidden" type="file" accept=".csv,.xlsx,.json" @change="importBatchTags" />
                </label>
              </div>
            </div>

            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <p class="text-[1.02rem] text-[#5C5144]">{{ t('audience.sync.batchTag.operationType') }}</p>
                <p class="text-sm text-[#6B93FF]">{{ batchTagMode === 'add' ? t('audience.sync.batchTag.addModeStatus') : t('audience.sync.batchTag.removeModeStatus') }}</p>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <button class="h-12 rounded-2xl border text-base transition-all" :class="batchTagMode === 'add' ? 'border-[#B99266] bg-[#F8F2E8] text-[#9A7750]' : 'border-[#E5E1D8] text-gray-500 bg-white'" @click="batchTagMode = 'add'">{{ t('audience.sync.batchTag.addTags') }}</button>
                <button class="h-12 rounded-2xl border text-base transition-all" :class="batchTagMode === 'remove' ? 'border-[#B99266] bg-[#F8F2E8] text-[#9A7750]' : 'border-[#E5E1D8] text-gray-500 bg-white'" @click="batchTagMode = 'remove'">{{ t('audience.sync.batchTag.removeTags') }}</button>
              </div>
            </div>

            <div class="space-y-4">
              <p class="text-[1.02rem] text-[#5C5144]">{{ t('audience.sync.batchTag.targetTags') }}</p>
              <div class="rounded-[1.4rem] border border-[#EEE4D6] bg-[#FEFCF8] p-5 flex flex-wrap gap-4">
                <label v-for="tag in allTagNames" :key="tag" class="inline-flex items-center gap-3 px-4 py-3 rounded-full border border-[#E9E1D5] bg-white text-[1.02rem] text-[#59524A] cursor-pointer">
                  <input v-model="batchTags" class="rounded-md border-[#D9D4CA] text-[#B99266]" type="checkbox" :value="tag" />
                  <span>{{ tag }}</span>
                </label>
              </div>
            </div>

            <div class="rounded-2xl bg-[#F8FAFD] px-6 py-5 text-sm text-[#A8B0BF] leading-8">
              <p>
                <iconify-icon class="align-[-2px] mr-2" icon="ph:info-light" width="18"></iconify-icon>
                {{ t('audience.sync.batchTag.note', { time: batchTagLastUsed }) }}
              </p>
            </div>

            <div class="flex justify-end gap-4 pt-6 border-t border-[#EEE8DE]">
              <button class="px-8 py-3 rounded-2xl border border-[#D9C9AF] text-[#9A7750] text-lg hover:bg-[#FBF7F1]" @click="closeModal">{{ t('common.cancel') }}</button>
              <button class="px-8 py-3 rounded-2xl bg-[#A9885C] text-white text-lg font-semibold hover:bg-[#8E724C]" @click="applyBatchTags">{{ t('audience.sync.batchTag.confirmAction') }}</button>
            </div>
          </div>
          <div v-else-if="modal === 'batchPush'" class="space-y-8">
            <div class="rounded-2xl bg-[#F7F2E8] px-6 py-4 flex items-center justify-between text-[1.02rem] text-[#958269]">
              <span>{{ t('audience.sync.batchPush.targetAudience', { count: selectedAudienceCount }) }}</span>
              <span>{{ t('audience.sync.batchPush.crossPlatformSync') }}</span>
            </div>

            <div>
              <label class="text-[1.02rem] text-[#5C5144] block mb-3">{{ t('audience.sync.batchPush.fields.content') }}</label>
              <textarea v-model="batchPush.content" class="w-full min-h-[150px] rounded-[1.2rem] border border-[#E5DCCF] bg-white px-5 py-4 text-base outline-none resize-none focus:border-[#B99266]" :placeholder="t('audience.sync.batchPush.placeholders.content')"></textarea>
            </div>

            <div>
              <label class="text-[1.02rem] text-[#5C5144] block mb-3">{{ t('audience.sync.batchPush.fields.sendTime') }}</label>
              <div class="grid grid-cols-2 gap-4">
                <label v-for="mode in batchPushTimeModes" :key="mode.value" class="h-14 rounded-2xl border border-[#E5DCCF] bg-white px-5 flex items-center gap-4 text-base text-[#72685D] cursor-pointer">
                  <input v-model="batchPush.timeMode" class="text-[#1E88FF]" name="batch-push-time" type="radio" :value="mode.value" />
                  <span>{{ mode.label }}</span>
                </label>
              </div>
              <input v-if="batchPush.timeMode === '定时发送'" v-model="batchPush.scheduledTime" class="w-full mt-4 rounded-[1rem] border border-[#E5DCCF] bg-white px-5 py-3 text-sm outline-none focus:border-[#B99266]" type="datetime-local" />
            </div>

            <div class="flex justify-end gap-4 pt-8 border-t border-[#EEE8DE]">
              <button class="px-8 py-3 rounded-2xl border border-[#D9C9AF] text-[#9A7750] text-lg hover:bg-[#FBF7F1]" @click="closeModal">{{ t('common.cancel') }}</button>
              <button class="px-8 py-3 rounded-2xl bg-[#A9885C] text-white text-lg font-semibold hover:bg-[#8E724C]" @click="confirmBatchPush">{{ t('audience.sync.batchPush.createTask') }}</button>
            </div>
          </div>
          <div v-else-if="modal === 'ruleConfig'" class="space-y-6"><div class="grid grid-cols-1 md:grid-cols-3 gap-4"><button v-for="rule in autoRules" :key="rule.title" class="p-4 rounded-xl border text-left transition-all" :class="ruleDraft.target === rule.title ? 'border-[#8C7355] bg-[#F0EDE5] text-[#8C7355]' : 'border-[#E5E1D8] bg-[#F9F8F4]'" @click="ruleDraft.target = rule.title"><p class="text-sm font-bold mb-1">{{ translateAutoRuleTitle(rule.title) }}</p><p class="text-[11px] text-gray-600 leading-relaxed">{{ translateAutoRuleDesc(rule.desc) }}</p></button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-5"><div><label class="form-label">{{ t('audience.tag.ruleConfig.fields.name') }}</label><input v-model="ruleDraft.name" class="form-input" :placeholder="t('audience.tag.ruleConfig.placeholders.name')" /></div><div><label class="form-label">{{ t('audience.tag.ruleConfig.fields.type') }}</label><select v-model="ruleDraft.type" class="form-input"><option v-for="option in ruleTypeOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></div><div><label class="form-label">{{ t('audience.tag.ruleConfig.fields.scan') }}</label><select v-model="ruleDraft.scan" class="form-input"><option v-for="option in ruleScanOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></div><div><label class="form-label">{{ t('audience.tag.ruleConfig.fields.threshold') }}</label><input v-model="ruleDraft.threshold" class="form-input" :placeholder="t('audience.tag.ruleConfig.placeholders.threshold')" /></div></div><div><label class="form-label">{{ t('audience.tag.ruleConfig.fields.condition') }}</label><textarea v-model="ruleDraft.condition" class="form-input resize-none" rows="4" :placeholder="t('audience.tag.ruleConfig.placeholders.condition')"></textarea></div><div class="p-4 bg-[#F9F8F4] border border-[#E5E1D8] rounded-xl"><p class="text-xs font-bold text-[#8C7355] mb-2">{{ t('audience.tag.ruleConfig.previewTitle') }}</p><p class="text-xs text-gray-600 leading-relaxed">{{ t('audience.tag.ruleConfig.previewSummary', { scan: translateRuleScan(ruleDraft.scan), threshold: ruleDraft.threshold || t('audience.tag.ruleConfig.pendingThreshold'), type: translateRuleType(ruleDraft.type) }) }}</p></div><button class="w-full btn-primary py-3 rounded-xl text-sm" @click="saveRuleConfig">{{ t('audience.tag.ruleConfig.saveButton') }}</button></div>
          <div v-else-if="modal === 'newTag'" class="space-y-8">
            <div class="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8">
              <div class="space-y-6">
                <div>
                  <label class="form-label">{{ t('audience.tag.newTag.fields.name') }} <span class="text-red-400">*</span></label>
                  <input v-model="newTag.name" class="form-input" :placeholder="t('audience.tag.newTag.placeholders.name')" />
                </div>
                <div>
                  <label class="form-label">{{ t('audience.tag.newTag.fields.type') }}</label>
                  <select v-model="newTag.type" class="form-input text-sm">
                    <option v-for="option in newTagTypeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                  </select>
                </div>
                <div>
                  <label class="form-label">{{ t('audience.tag.newTag.fields.description') }}</label>
                  <textarea v-model="newTag.desc" class="form-input resize-none" rows="4" :placeholder="t('audience.tag.newTag.placeholders.description')"></textarea>
                </div>
                <div class="grid grid-cols-[1fr_auto_1fr] gap-4 items-end">
                  <div>
                    <label class="form-label">{{ t('audience.tag.newTag.fields.color') }}</label>
                    <select v-model="newTag.dot" class="form-input text-sm">
                      <option v-for="color in tagColorOptions" :key="color.value" :value="color.value">{{ color.label }}</option>
                    </select>
                  </div>
                  <div class="w-11 h-11 rounded-lg border border-[#E5E1D8]" :class="newTag.dot"></div>
                  <div>
                    <label class="form-label">{{ t('audience.tag.newTag.fields.icon') }}</label>
                    <select v-model="newTag.icon" class="form-input text-sm">
                      <option v-for="icon in buddhistIcons" :key="icon.icon" :value="icon.icon">{{ icon.label }}</option>
                    </select>
                  </div>
                </div>
                <div class="rounded-[1.35rem] border border-[#E6DFD2] bg-[#F9F6EF] p-6 space-y-4">
                  <p class="text-base font-semibold text-[#7D705F]">{{ t('audience.tag.newTag.smartRulesTitle') }}</p>
                  <div class="flex items-center gap-3">
                    <span class="text-sm text-gray-500">{{ t('audience.tag.newTag.smartRuleCondition') }}</span>
                    <select v-model="newTag.scan" class="flex-1 bg-white border border-[#E5E1D8] rounded-xl px-4 py-2 text-sm outline-none">
                      <option v-for="option in newTagScanOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
                    </select>
                  </div>
                  <p class="text-sm text-[#8D7A61]">{{ t('audience.tag.newTag.estimatedCoverage', { count: estimatedTagCoverage }) }}</p>
                </div>
              </div>

              <div class="space-y-6">
                <div class="rounded-[1.5rem] border border-[#E8E1D6] bg-white p-7 min-h-[240px] flex flex-col items-center justify-center text-center">
                  <p class="text-sm text-[#B9B4AD] font-medium">{{ t('audience.tag.newTag.preview.effectTitle') }}</p>
                  <div class="mt-8 inline-flex items-center gap-3 px-6 py-3 rounded-full border bg-[#FAF7F2]" :class="newTagPreviewColor">
                    <iconify-icon :icon="newTag.icon" width="18"></iconify-icon>
                    <span class="text-2xl font-semibold">{{ newTag.name || t('audience.tag.newTag.preview.namePreview') }}</span>
                  </div>
                  <p class="mt-10 text-sm text-[#C3BDB4] leading-7">{{ t('audience.tag.newTag.preview.effectHint') }}</p>
                  <p class="mt-4 max-w-md text-sm leading-7 text-[#7E776E]">{{ newTag.scenario || t('audience.tag.newTag.preview.scenarioPreview') }}</p>
                </div>

                <div class="space-y-4">
                  <p class="text-[1.05rem] font-semibold text-[#5C5144]">{{ t('audience.tag.newTag.fields.scenario') }}</p>
                  <button
                    v-for="sample in newTagScenarioSamples"
                    :key="sample.title"
                    class="w-full text-left rounded-[1.3rem] border bg-[#FBF8F2] p-5 transition-colors"
                    :class="selectedScenarioSampleTitle === sample.title ? 'border-[#C49A6C] bg-[#F8F1E6]' : 'border-[#E7DFD2] hover:border-[#CDB089]'"
                    @click="applyTagScenarioSample(sample)"
                  >
                    <div class="flex items-center justify-between gap-4">
                      <p class="text-[1.02rem] font-semibold text-[#5C5144]">{{ sample.title }}</p>
                      <span class="text-sm" :class="selectedScenarioSampleTitle === sample.title ? 'text-[#9A7750]' : 'text-[#C1B8AC]'">{{ t('audience.tag.newTag.applySample') }}</span>
                    </div>
                    <p class="mt-3 text-sm text-[#7E776E] leading-7">{{ sample.content }}</p>
                  </button>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-4 pt-8 border-t border-[#EEE8DE]">
              <button class="px-8 py-3 rounded-2xl border border-[#D9C9AF] text-[#9A7750] text-lg hover:bg-[#FBF7F1]" @click="closeModal">{{ t('common.cancel') }}</button>
              <button class="px-8 py-3 rounded-2xl bg-[#A9885C] text-white text-lg font-semibold hover:bg-[#8E724C]" @click="createTag">{{ t('audience.tag.newTag.createButton') }}</button>
            </div>
          </div>
          <div v-else-if="modal === 'replyRule'" class="space-y-5"><div><label class="form-label">{{ t('audience.bot.replyRule.fields.keywords') }}</label><input v-model="replyRuleDraft.keywords" class="form-input" :placeholder="t('audience.bot.replyRule.placeholders.keywords')" /></div><div><label class="form-label">{{ t('audience.bot.replyRule.fields.match') }}</label><select v-model="replyRuleDraft.match" class="form-input"><option v-for="option in replyMatchOptions" :key="option.value" :value="option.value">{{ option.label }}</option></select></div><div><label class="form-label">{{ t('audience.bot.replyRule.fields.reply') }}</label><textarea v-model="replyRuleDraft.reply" class="form-input resize-none" rows="4" :placeholder="t('audience.bot.replyRule.placeholders.reply')"></textarea></div><label class="flex items-center space-x-2 text-xs text-gray-500"><input v-model="replyRuleDraft.enabled" class="text-[#8C7355]" type="checkbox" /><span>{{ t('audience.bot.replyRule.saveImmediately') }}</span></label><button class="w-full btn-primary py-3 rounded-xl text-sm" @click="saveReplyRule">{{ t('audience.bot.replyRule.saveButton') }}</button></div>
          <div v-else-if="modal === 'confirmPush'" class="space-y-5 text-center"><div class="w-16 h-16 bg-[#F0EDE5] text-[#8C7355] rounded-full flex items-center justify-center mx-auto"><iconify-icon icon="ph:paper-plane-tilt-bold" width="34"></iconify-icon></div><p class="text-sm text-gray-500 leading-relaxed">{{ t('audience.push.create.confirm.message', { count: '2,480', title: pushDraft.title || t('audience.push.create.unnamedPush') }) }}</p><div class="flex gap-3"><button class="flex-1 btn-outline py-3 rounded-xl text-sm" @click="closeModal">{{ t('common.cancel') }}</button><button class="flex-1 btn-primary py-3 rounded-xl text-sm" @click="publishPushTask">{{ t('audience.push.create.confirm.button') }}</button></div></div>
        </div>
      </div>
    </div>

    <div v-if="toastText" class="fixed right-8 bottom-8 z-[80] bg-[#2D2D2D] text-white px-5 py-3 rounded-xl text-xs shadow-2xl">{{ toastText }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { CURRENT_AUDIENCE_USER_ID, getAudienceBotConfig, getPushData, getPushHistory, linkAudienceTagUsers, manageAudienceTags, mockAudienceUsers, mockAutoRules, mockAutoTagGroups, mockBotConfig, mockBotMetrics, mockConfigMetrics, mockManualTags, mockPushConfigs, mockPushMetrics, mockPushTasks, mockReplyRules, mockSyncMetrics, saveAudienceBotConfig, saveAudienceTag, saveAudienceTagRule, searchAudienceUsers, sendAudiencePrivateMessage, submitPushTask, toggleAudienceBot, type AudienceUser } from '@/services/audienceApi'

type TabKey = 'sync' | 'tag' | 'push' | 'bot'
type PushSubtab = 'history' | 'config'
type ModalKey = null | 'userDetail' | 'batchTag' | 'batchPush' | 'newTag' | 'ruleConfig' | 'confirmPush' | 'replyRule'

const REPLY_MATCH_EXACT = 'exact'
const REPLY_MATCH_FUZZY = 'fuzzy'
const REPLY_MATCH_SEMANTIC = 'semantic'
const BOT_FOLLOW_INTERACTION_FREQUENCY = 'interactionFrequency'
const BOT_FOLLOW_FIRST_DONATION = 'firstDonation'
const BOT_FOLLOW_REGISTERED_OVER_YEAR = 'registeredOverYear'

// 占位方法，解决构建缺失方法报错
function saveAutoDraft() {}
function applyAutoTemplate(key: string) {}
function toggleAutoEvent(event: string) {}
function exportAudienceUsers() {}
function importAudienceUsers() {}

const { t } = useI18n()

const tabs = computed<{ key: TabKey; label: string }[]>(() => [{ key: 'sync', label: t('audience.tabs.sync') }, { key: 'tag', label: t('audience.tabs.tag') }, { key: 'push', label: t('audience.tabs.push') }, { key: 'bot', label: t('audience.tabs.bot') }])
const pushSubtabs = computed<{ key: PushSubtab; label: string }[]>(() => [{ key: 'history', label: t('audience.push.subtabs.history') }, { key: 'config', label: t('audience.push.subtabs.config') }])
const activeTab = ref<TabKey>('sync')
const pushSubtab = ref<PushSubtab>('history')
const pushMode = ref<'list' | 'create' | 'auto'>('list')
const modal = ref<ModalKey>(null)
const syncing = ref(false)
const toastText = ref('')
const heads = computed(() => [t('audience.sync.table.userId'), t('audience.sync.table.username'), t('audience.sync.table.ageGender'), t('audience.sync.table.contact'), t('audience.sync.table.channel'), t('audience.sync.table.syncTime'), t('audience.sync.table.tag'), t('audience.sync.table.actions')])
const channelNames = ['YouTube', 'Facebook', 'TikTok', 'Line', 'Instagram']
const filters = ref({ channel: '全部渠道', gender: '全部', date: '' })
const selectedUserIds = ref<string[]>([])
const selectedUser = ref<AudienceUser | null>(null)
const privateMessage = ref(t('audience.sync.detail.defaultPrivateMessage'))
const users = ref<AudienceUser[]>(mockAudienceUsers)
const syncMetrics = ref(mockSyncMetrics)
const displaySyncMetrics = computed(() => syncMetrics.value.map((metric) => ({
  ...metric,
  label: translateSyncMetricLabel(metric.label),
  hint: translateSyncMetricHint(metric.hint)
})))
const filteredUsers = computed(() => users.value.filter((user) => (filters.value.channel === '全部渠道' || user.channel === filters.value.channel) && (filters.value.gender === '全部' || user.gender === filters.value.gender)))
const allVisibleSelected = computed(() => filteredUsers.value.length > 0 && filteredUsers.value.every((user) => selectedUserIds.value.includes(user.id)))
const autoTagGroups = ref(mockAutoTagGroups)
const autoRules = ref(mockAutoRules)
const displayAutoTagGroups = computed(() => autoTagGroups.value.map((group) => ({
  ...group,
  title: translateAutoGroupTitle(group.title),
  tags: group.tags.map((tag) => ({ ...tag, name: translateTagName(tag.name) }))
})))
const ruleDraft = ref({ target: '活跃度规则', name: '高活跃信众自动识别', type: '活跃度规则', scan: '近 30 天跨平台互动', threshold: '评论/私信 >= 5 次', condition: '观看弘法视频超过 3 条，且近 30 天内至少完成 1 次私信咨询或法会报名。' })
const ruleTypeOptions = computed(() => [{ value: '活跃度规则', label: t('audience.tag.rules.activityTitle') }, { value: '兴趣识别规则', label: t('audience.tag.ruleConfig.typeOptions.interest') }, { value: '身份分层规则', label: t('audience.tag.ruleConfig.typeOptions.identity') }, { value: '手动复核规则', label: t('audience.tag.ruleConfig.typeOptions.manualReview') }])
const ruleScanOptions = computed(() => [{ value: '近 30 天跨平台互动', label: t('audience.tag.ruleConfig.scanOptions.recent30') }, { value: '近 90 天法会与供奉记录', label: t('audience.tag.ruleConfig.scanOptions.recent90') }, { value: '全部历史内容偏好', label: t('audience.tag.ruleConfig.scanOptions.allHistory') }])
const manualTags = ref(mockManualTags)
const displayManualTags = computed(() => manualTags.value.map((tag) => ({ ...tag, name: translateManualTagName(tag.name), type: translateManualTagType(tag.type) })))
const newTag = ref({ name: '', type: '手动标签', scan: '全部信众资料', dot: 'bg-red-400', icon: 'ri:lotus-fill', scenario: '', desc: '' })
const newTagTypeOptions = computed(() => [{ value: '手动标签', label: t('audience.tag.newTag.types.manual') }, { value: '自动标签', label: t('audience.tag.newTag.types.auto') }, { value: '活动标签', label: t('audience.tag.newTag.types.activity') }, { value: '身份标签', label: t('audience.tag.newTag.types.identity') }, { value: '兴趣标签', label: t('audience.tag.newTag.types.interest') }])
const newTagScanOptions = computed(() => [{ value: '全部信众资料', label: t('audience.tag.newTag.scanOptions.allAudience') }, { value: '近 30 天互动记录', label: t('audience.tag.newTag.scanOptions.recent30') }, { value: '法会报名与供奉记录', label: t('audience.tag.newTag.scanOptions.eventsAndOfferings') }, { value: 'AI 内容偏好识别', label: t('audience.tag.newTag.scanOptions.aiPreference') }])
const tagColors = [{ dot: 'bg-red-400', tone: 'bg-red-50 text-red-600 border-red-100' }, { dot: 'bg-blue-400', tone: 'bg-blue-50 text-blue-600 border-blue-100' }, { dot: 'bg-green-400', tone: 'bg-green-50 text-green-600 border-green-100' }, { dot: 'bg-purple-400', tone: 'bg-purple-50 text-purple-600 border-purple-100' }, { dot: 'bg-amber-400', tone: 'bg-amber-50 text-amber-600 border-amber-100' }]
const tagColorOptions = computed(() => [{ value: 'bg-red-400', label: t('audience.tag.newTag.colors.red') }, { value: 'bg-blue-400', label: t('audience.tag.newTag.colors.blue') }, { value: 'bg-green-400', label: t('audience.tag.newTag.colors.green') }, { value: 'bg-purple-400', label: t('audience.tag.newTag.colors.purple') }, { value: 'bg-amber-400', label: t('audience.tag.newTag.colors.amber') }])
const buddhistIcons = computed(() => [{ icon: 'ri:lotus-fill', label: t('audience.tag.newTag.icons.lotus') }, { icon: 'ph:hands-praying-light', label: t('audience.tag.newTag.icons.prayer') }, { icon: 'ph:sparkle-light', label: t('audience.tag.newTag.icons.vow') }, { icon: 'ph:leaf-light', label: t('audience.tag.newTag.icons.bodhi') }, { icon: 'ph:sun-horizon-light', label: t('audience.tag.newTag.icons.morning') }])
const newTagPreviewColor = computed(() => tagColors.find((color) => color.dot === newTag.value.dot)?.tone ?? 'bg-[#F0EDE5] text-[#8C7355]')
const selectedScenarioSampleTitle = ref('')
const allTagNames = computed(() => [t('audience.tag.defaultTags.tag1'), t('audience.tag.defaultTags.tag2'), t('audience.tag.defaultTags.tag3'), t('audience.tag.defaultTags.tag4'), ...displayManualTags.value.map((tag) => tag.name)])
const batchTags = ref<string[]>([])
const batchTagMode = ref<'add' | 'remove'>('add')
const batchTagLastUsed = ref('2026-02-12 14:00')
const batchPush = ref({ title: '五月共修活动提醒', content: '阿弥陀佛，五月共修活动即将开启，诚邀同修线上随喜参与。', channels: ['YouTube', 'Facebook'], timeMode: '立即发送', scheduledTime: '2026-05-02T09:00' })
const batchPushTimeModes = computed(() => [{ value: '立即发送', label: t('audience.sync.batchPush.sendNow') }, { value: '定时发送', label: t('audience.sync.batchPush.scheduleSend') }])
const selectedAudienceCount = computed(() => selectedUserIds.value.length || filteredUsers.value.length)
const estimatedTagCoverage = computed(() => Math.max(36, Math.round(selectedAudienceCount.value * 0.68)))
const newTagScenarioSamples = computed(() => [{ title: t('audience.tag.newTag.samples.event.title'), content: t('audience.tag.newTag.samples.event.content') }, { title: t('audience.tag.newTag.samples.classification.title'), content: t('audience.tag.newTag.samples.classification.content') }])
const pushMetrics = ref(mockPushMetrics)
const pushTasks = ref(mockPushTasks)
const displayPushMetrics = computed(() => pushMetrics.value.map((metric) => ({ ...metric, label: translatePushMetricLabel(metric.label) })))
const displayPushTasks = computed(() => pushTasks.value.map((task) => ({ ...task, type: translatePushTaskType(task.type), status: translatePushTaskStatus(task.status) })))
const configMetrics = ref(mockConfigMetrics)
const displayConfigMetrics = computed(() => configMetrics.value.map((metric) => ({ ...metric, label: translateConfigMetricLabel(metric.label) })))
const configSearch = ref('')
const configStatus = ref('所有状态')
const selectedConfigIds = ref<number[]>([])
const configs = ref(mockPushConfigs)
const filteredConfigs = computed(() => configs.value.filter((config) => (!configSearch.value || `${config.name}${config.trigger}`.includes(configSearch.value)) && (configStatus.value === '所有状态' || (configStatus.value === '启用中' ? config.enabled : !config.enabled))))
const allConfigsSelected = computed(() => filteredConfigs.value.length > 0 && filteredConfigs.value.every((config) => selectedConfigIds.value.includes(config.id)))
const pushDraft = ref({ title: '', content: '', link: '', ai: true, timeMode: '立即推送' })
const pushTimeModes = computed(() => [{ value: '立即推送', label: t('audience.push.create.sendSettings.sendNow') }, { value: '定时推送', label: t('audience.push.create.sendSettings.scheduleSend') }, { value: '周期性推送', label: t('audience.push.create.sendSettings.recurringSend') }])
const aiPushOptions = computed(() => [{ icon: 'ph:magic-wand-light', title: t('audience.push.create.aiOptions.item1.title'), desc: t('audience.push.create.aiOptions.item1.desc') }, { icon: 'ph:clock-afternoon-light', title: t('audience.push.create.aiOptions.item2.title'), desc: t('audience.push.create.aiOptions.item2.desc') }, { icon: 'ph:users-four-light', title: t('audience.push.create.aiOptions.item3.title'), desc: t('audience.push.create.aiOptions.item3.desc') }])
const autoStep = ref(1)
const autoMode = ref<'easy' | 'pro'>('easy')
const editingConfigId = ref<number | null>(null)
const autoConfigTitle = computed(() => editingConfigId.value ? t('audience.automation.header.editTitle') : t('audience.automation.header.newTitle'))
const autoSteps = computed(() => [{ id: 1, label: t('audience.push.auto.steps.step1') }, { id: 2, label: t('audience.push.auto.steps.step2') }, { id: 3, label: t('audience.push.auto.steps.step3') }, { id: 4, label: t('audience.push.auto.steps.step4') }])
const autoHint = computed(() => ['明确的配置名称是追踪转化的第一步。', '一个精准的触发器是提升互动率的关键。', '执行动作决定系统如何触达信众。', '频率限制可避免过度打扰。'][autoStep.value - 1])
const priorities = computed(() => ['低', '中', '高'].map((value) => ({ value, label: value === '低' ? t('audience.push.auto.basic.priority.low') : value === '中' ? t('audience.push.auto.basic.priority.medium') : t('audience.push.auto.basic.priority.high') })))
const triggers = computed(() => [{ key: 'time', label: t('audience.push.auto.trigger.time.title'), icon: 'ph:clock-bold', color: 'bg-blue-50 text-blue-500', desc: t('audience.push.auto.trigger.time.desc') }, { key: 'event', label: t('audience.push.auto.trigger.event.title'), icon: 'ph:lightning-bold', color: 'bg-orange-50 text-orange-500', desc: t('audience.push.auto.trigger.event.desc') }, { key: 'behavior', label: t('audience.push.auto.trigger.behavior.title'), icon: 'ph:footprints-bold', color: 'bg-green-50 text-green-500', desc: t('audience.push.auto.trigger.behavior.desc') }, { key: 'content', label: t('audience.push.auto.trigger.content.title'), icon: 'ph:magnifying-glass-bold', color: 'bg-purple-50 text-purple-500', desc: t('audience.push.auto.trigger.content.desc') }])
const templates = ['【佛诞专刊】浴佛节法讯', '【欢迎词】新同修入群指引', '【共修提醒】清晨禅修邀请']
const autoTemplatePresets = computed(() => [{ key: 'welcome', title: t('audience.push.auto.basic.templates.welcome.title'), desc: t('audience.push.auto.basic.templates.welcome.desc'), icon: 'ph:hand-waving-light', color: 'bg-orange-50 text-orange-500' }, { key: 'reminder', title: t('audience.push.auto.basic.templates.reminder.title'), desc: t('audience.push.auto.basic.templates.reminder.desc'), icon: 'ph:bell-ringing-light', color: 'bg-blue-50 text-blue-500' }])
const triggerTimeOptions = computed(() => [{ title: '定时触发', label: t('audience.push.auto.trigger.timeOptions.scheduled.title'), desc: t('audience.push.auto.trigger.timeOptions.scheduled.desc') }, { title: '周期性触发', label: t('audience.push.auto.trigger.timeOptions.recurring.title'), desc: t('audience.push.auto.trigger.timeOptions.recurring.desc') }])
const triggerEvents = computed(() => ['新信众关注', '首次在线供奉', '线下活动报名'].map((event) => ({ value: event, label: translateTriggerEvent(event) })))
const autoBehaviors = computed(() => [{ name: t('audience.push.auto.trigger.behaviors.item1.name'), source: t('audience.push.auto.trigger.behaviors.item1.source') }, { name: t('audience.push.auto.trigger.behaviors.item2.name'), source: t('audience.push.auto.trigger.behaviors.item2.source') }])
const autoSentimentOptions = computed(() => [{ value: '不限', label: t('audience.automation.trigger.sentimentOptions.all') }, { value: '积极/法喜', label: t('audience.automation.trigger.sentimentOptions.positive') }, { value: '消极/寻求帮助', label: t('audience.automation.trigger.sentimentOptions.negative') }, { value: '中性', label: t('audience.automation.trigger.sentimentOptions.neutral') }])
const actionModes = computed(() => [{ value: '使用模板', label: t('audience.push.auto.actions.modes.template') }, { value: '自定义内容', label: t('audience.push.auto.actions.modes.custom') }, { value: 'AI 自动生成', label: t('audience.push.auto.actions.modes.ai') }])
const autoExecutionTimingOptions = computed(() => [{ value: '立即推送', label: t('audience.automation.actions.executionOptions.sendNow') }, { value: '延迟 5 分钟推送', label: t('audience.automation.actions.executionOptions.delayFiveMinutes') }, { value: '智能择时 (AI 预测信众活跃点)', label: t('audience.automation.actions.executionOptions.aiOptimized') }])
const autoDraft = ref({ name: '', desc: '', priority: '中', initialEnabled: true, trigger: '时间触发', triggerTime: '周期性触发', events: ['新信众关注'], keywords: '', sentiment: '不限', template: templates[0], actionMode: '使用模板', channels: ['YouTube', 'Facebook'], executionTiming: '智能择时 (AI 预测信众活跃点)', frequency: '仅在生命周期内触发 1 次', start: '2026-05-02', end: '2027-05-02', userLimit: 3, dailyQuota: 5000, cooldown: 24 })
const botConfig = ref(normalizeBotConfig(mockBotConfig))
const botMetrics = ref(mockBotMetrics)
const replyRules = ref(normalizeReplyRules(mockReplyRules))
const displayBotMetrics = computed(() => botMetrics.value.map((metric) => ({ ...metric, label: translateBotMetricLabel(metric.label) })))
const displayReplyRules = computed(() => replyRules.value.map((rule) => ({
  ...rule,
  keywords: translateBotReplyKeywords(rule.keywords),
  match: translateReplyMatch(rule.match),
  reply: translateBotReplyContent(rule.reply)
})))
const replyRuleDraft = ref({ keywords: '', match: REPLY_MATCH_FUZZY, reply: '', enabled: true })
const replyMatchOptions = computed(() => [{ value: REPLY_MATCH_EXACT, label: t('audience.bot.replyRule.match.exact') }, { value: REPLY_MATCH_FUZZY, label: t('audience.bot.replyRule.match.fuzzy') }, { value: REPLY_MATCH_SEMANTIC, label: t('audience.bot.replyRule.match.semantic') }])
const botFollowConditionOptions = computed(() => [{ value: BOT_FOLLOW_INTERACTION_FREQUENCY, label: t('audience.bot.autoFollow.conditions.interactionFrequency') }, { value: BOT_FOLLOW_FIRST_DONATION, label: t('audience.bot.autoFollow.conditions.firstDonation') }, { value: BOT_FOLLOW_REGISTERED_OVER_YEAR, label: t('audience.bot.autoFollow.conditions.registeredOverYear') }])

const modalTitle = computed(() => {
  if (modal.value === 'userDetail') return t('audience.sync.detail.title')
  if (modal.value === 'batchTag') return t('audience.sync.batchTag.title')
  if (modal.value === 'batchPush') return t('audience.sync.batchPush.title')
  if (modal.value === 'ruleConfig') return t('audience.tag.ruleConfig.title')
  if (modal.value === 'newTag') return t('audience.tag.newTag.title')
  if (modal.value === 'replyRule') return t('audience.bot.replyRule.title')
  return t('audience.push.create.confirm.title')
})
const modalSubtitle = computed(() => modal.value === 'batchTag' ? t('audience.sync.batchTag.subtitle') : modal.value === 'ruleConfig' ? t('audience.tag.ruleConfig.subtitle') : modal.value === 'replyRule' ? t('audience.bot.replyRule.subtitle') : '')
const modalWidth = computed(() => modal.value === 'newTag' ? 'max-w-5xl' : modal.value === 'batchTag' ? 'max-w-4xl' : modal.value === 'batchPush' || modal.value === 'userDetail' || modal.value === 'ruleConfig' ? 'max-w-2xl' : 'max-w-lg')

const channelFilterOptions = computed(() => [{ value: '全部渠道', label: t('audience.sync.filters.allChannels') }, ...channelNames.map((channel) => ({ value: channel, label: channel }))])
const genderFilterOptions = computed(() => [{ value: '全部', label: t('audience.sync.filters.genders.all') }, { value: '男', label: t('audience.sync.filters.genders.male') }, { value: '女', label: t('audience.sync.filters.genders.female') }, { value: '未知', label: t('audience.sync.filters.genders.unknown') }])
const configStatusOptions = computed(() => [{ value: '所有状态', label: t('audience.push.config.statusOptions.all') }, { value: '启用中', label: t('audience.push.config.statusOptions.enabled') }, { value: '已禁用', label: t('audience.push.config.statusOptions.disabled') }])

onMounted(() => {
  loadAudienceUsers()
  loadPushData()
  loadPushHistory()
  loadBotConfig()
})
watch(filters, loadAudienceUsers, { deep: true })

async function loadAudienceUsers() {
  const response = await searchAudienceUsers({ channel: filters.value.channel, gender: filters.value.gender, date: filters.value.date })
  if (!response.success) return
  users.value = response.data.items
  syncMetrics.value = response.data.metrics
}

async function loadPushData() {
  const response = await getPushData()
  if (!response.success) return
  pushMetrics.value = response.data.metrics
  configMetrics.value = response.data.configMetrics
}

async function loadPushHistory() {
  const response = await getPushHistory()
  if (response.success) pushTasks.value = response.data.items
}

async function loadBotConfig() {
  const response = await getAudienceBotConfig()
  if (!response.success) return
  botConfig.value = normalizeBotConfig(response.data.config)
  botMetrics.value = response.data.metrics
  replyRules.value = normalizeReplyRules(response.data.replyRules)
}

function switchTab(tab: TabKey) { activeTab.value = tab; pushMode.value = 'list' }
  function openModal(name: Exclude<ModalKey, null>) {
    modal.value = name
    if (name === 'batchTag') batchTagMode.value = 'add'
  }
function closeModal() { modal.value = null }
function toast(message: string) { toastText.value = message; window.setTimeout(() => { toastText.value = '' }, 1800) }
async function syncAll() { syncing.value = true; await loadAudienceUsers(); syncing.value = false; toast(t('audience.sync.toasts.synced')) }
function channelIcon(channel: string) { return { YouTube: 'logos:youtube-icon', Facebook: 'logos:facebook', TikTok: 'logos:tiktok-icon', Line: 'logos:line', Instagram: 'skill-icons:instagram' }[channel] ?? 'ph:users-light' }
function tagColor(tag: string) { if (tag.includes('禅修') || tag.includes('法会')) return 'bg-green-50 text-green-600 border-green-100'; if (tag.includes('捐献') || tag.includes('资深')) return 'bg-blue-50 text-blue-600 border-blue-100'; if (tag.includes('初学') || tag.includes('年轻')) return 'bg-yellow-50 text-yellow-600 border-yellow-100'; return 'bg-[#F0EDE5] text-[#8C7355]' }
function toggleVisibleSelection() { selectedUserIds.value = allVisibleSelected.value ? [] : filteredUsers.value.map((user) => user.id) }
function openUserDetail(user: AudienceUser) { selectedUser.value = user; openModal('userDetail') }
async function sendPrivateMessage() { await sendAudiencePrivateMessage({ targetUserId: selectedUser.value?.id, content: privateMessage.value }); toast(t('audience.sync.toasts.privateSent', { name: selectedUser.value?.name || '' })); closeModal() }
  async function applyBatchTags() { const userIds = selectedUserIds.value.length ? selectedUserIds.value : filteredUsers.value.map((user) => user.id); await manageAudienceTags({ userIds, tags: batchTags.value, action: batchTagMode.value }); await linkAudienceTagUsers({ userIds, tags: batchTags.value }); batchTagLastUsed.value = new Date().toLocaleString('sv-SE').replace('T', ' '); toast(t('audience.sync.toasts.batchTagged', { count: userIds.length })); closeModal() }
function exportBatchTags() { const count = selectedUserIds.value.length || filteredUsers.value.length; toast(`已导出 ${count} 名信众标签数据`) }
function importBatchTags(event: Event) { const input = event.target as HTMLInputElement; const fileName = input.files?.[0]?.name; if (fileName) toast(`已导入标签文件：${fileName}`); input.value = '' }
function toggleBatchPushChannel(channel: string) { const index = batchPush.value.channels.indexOf(channel); index >= 0 ? batchPush.value.channels.splice(index, 1) : batchPush.value.channels.push(channel) }
  async function confirmBatchPush() { await submitPushTask({ ...batchPush.value, title: batchPush.value.title || t('audience.sync.batchPush.defaultTitle'), userIds: selectedUserIds.value }); const timeText = batchPush.value.timeMode === '立即发送' ? t('audience.sync.batchPush.sendNow') : `${t('audience.sync.batchPush.scheduleSend')}：${batchPush.value.scheduledTime}`; toast(t('audience.sync.toasts.batchPushCreated', { time: timeText })); closeModal() }
async function saveRuleConfig() { await saveAudienceTagRule(ruleDraft.value); toast(t('audience.tag.toasts.ruleSaved', { name: ruleDraft.value.name || ruleDraft.value.target })); closeModal() }
function applyTagScenarioSample(sample: { title: string; content: string }) {
  const previousSampleTitle = selectedScenarioSampleTitle.value
  selectedScenarioSampleTitle.value = sample.title
  if (!newTag.value.name.trim() || newTag.value.name === previousSampleTitle) {
    newTag.value.name = sample.title
  }
  newTag.value.desc = sample.content
  newTag.value.scenario = sample.content
}
  async function createTag() { if (!newTag.value.name.trim()) return; await saveAudienceTag(newTag.value); manualTags.value.unshift({ name: newTag.value.name.trim(), count: 0, dot: newTag.value.dot, icon: newTag.value.icon, type: newTag.value.type }); newTag.value = { name: '', type: '手动标签', scan: '全部信众资料', dot: 'bg-red-400', icon: 'ri:lotus-fill', scenario: '', desc: '' }; selectedScenarioSampleTitle.value = ''; toast(t('audience.tag.toasts.tagCreated')); closeModal() }
async function editTag(name: string) { await saveAudienceTag({ name, action: 'edit' }); toast(t('audience.tag.toasts.editingTag', { name })) }
async function deleteTag(name: string) { await saveAudienceTag({ name, action: 'delete' }); manualTags.value = manualTags.value.filter((tag) => tag.name !== name); toast(t('audience.tag.toasts.tagDeleted')) }
function toggleAllConfigs() { selectedConfigIds.value = allConfigsSelected.value ? [] : filteredConfigs.value.map((config) => config.id) }
async function batchConfigStatus(enabled: boolean) { await submitPushTask({ action: 'batch-config-status', ids: selectedConfigIds.value, enabled }); configs.value.forEach((config) => { if (selectedConfigIds.value.includes(config.id)) config.enabled = enabled }); toast(enabled ? t('audience.push.config.toasts.batchEnabled') : t('audience.push.config.toasts.batchDisabled')) }
async function batchDeleteConfig() { await submitPushTask({ action: 'batch-delete-config', ids: selectedConfigIds.value }); configs.value = configs.value.filter((config) => !selectedConfigIds.value.includes(config.id)); selectedConfigIds.value = []; toast(t('audience.push.config.toasts.batchDeleted')) }
function testConfig(name: string) { toast(t('audience.push.config.toasts.testPassed', { name })) }
function copyConfig(id: number) { const source = configs.value.find((config) => config.id === id); if (!source) return; configs.value.unshift({ ...source, id: Date.now(), name: `${source.name} ${t('audience.push.config.copySuffix')}`, enabled: false }); toast(t('audience.push.config.toasts.copied')) }
async function toggleConfigEnabled(id: number) { const config = configs.value.find((item) => item.id === id); if (!config) return; await submitPushTask({ action: 'toggle-config', id, enabled: !config.enabled }); config.enabled = !config.enabled }
async function deleteConfig(id: number) { await submitPushTask({ action: 'delete-config', id }); configs.value = configs.value.filter((config) => config.id !== id); toast(t('audience.push.config.toasts.deleted')) }
function editConfig(id: number) { const config = configs.value.find((item) => item.id === id); if (!config) return; editingConfigId.value = id; autoDraft.value = { ...autoDraft.value, name: config.name, desc: config.desc, trigger: config.trigger, template: config.action }; autoStep.value = 1; pushMode.value = 'auto' }
async function publishPushTask() { const response = await submitPushTask(pushDraft.value); pushTasks.value.unshift({ title: pushDraft.value.title || t('audience.push.create.unnamedPush'), type: pushDraft.value.timeMode, time: '2026-05-02 09:00', people: '2,480', read: '0', click: '0', status: response.success ? response.data.status : '待发送' }); pushDraft.value = { title: '', content: '', link: '', ai: true, timeMode: '立即推送' }; pushMode.value = 'list'; pushSubtab.value = 'history'; toast(t('audience.push.create.toasts.published')); closeModal() }
function toggleAutoChannel(channel: string) { const index = autoDraft.value.channels.indexOf(channel); index >= 0 ? autoDraft.value.channels.splice(index, 1) : autoDraft.value.channels.push(channel) }
async function finishAutoConfig() { await submitPushTask({ action: 'save-auto-config', config: autoDraft.value, id: editingConfigId.value }); const payload = { name: autoDraft.value.name || t('audience.push.auto.defaultConfigName'), desc: autoDraft.value.desc || t('audience.push.auto.defaultConfigDesc'), trigger: autoDraft.value.trigger, triggerColor: 'bg-blue-50 text-blue-600', action: autoDraft.value.template, actionIcon: 'ph:chat-text-light', enabled: true, createdAt: '2026-05-02' }; if (editingConfigId.value) { const config = configs.value.find((item) => item.id === editingConfigId.value); if (config) Object.assign(config, payload); toast(t('audience.push.auto.toasts.saved')) } else { configs.value.unshift({ id: Date.now(), ...payload }); toast(t('audience.push.auto.toasts.enabled')) } cancelAutoConfig() }
function cancelAutoConfig() { pushMode.value = 'list'; pushSubtab.value = 'config'; autoStep.value = 1; editingConfigId.value = null }
async function toggleBotRunning() { botConfig.value.running = !botConfig.value.running; await toggleAudienceBot({ running: botConfig.value.running }) }
async function toggleBotAutoLike() { botConfig.value.autoLike = !botConfig.value.autoLike; await saveAudienceBotConfig({ config: botConfig.value }) }
async function toggleBotAutoFollow() { botConfig.value.autoFollow = !botConfig.value.autoFollow; await saveAudienceBotConfig({ config: botConfig.value }) }
async function toggleReplyRule(id: number) { const rule = replyRules.value.find((item) => item.id === id); if (!rule) return; rule.enabled = !rule.enabled; await saveAudienceBotConfig({ replyRule: rule }) }
async function saveBotSettings() { await saveAudienceBotConfig({ config: botConfig.value, replyRules: replyRules.value }); toast(t('audience.bot.toasts.saved')) }
function openReplyRuleModal() { replyRuleDraft.value = { keywords: '', match: REPLY_MATCH_FUZZY, reply: '', enabled: true }; openModal('replyRule') }
async function saveReplyRule() { if (!replyRuleDraft.value.keywords.trim() || !replyRuleDraft.value.reply.trim()) return; const rule = { id: Date.now(), keywords: replyRuleDraft.value.keywords.trim(), match: replyRuleDraft.value.match, reply: replyRuleDraft.value.reply.trim(), enabled: replyRuleDraft.value.enabled }; await saveAudienceBotConfig({ replyRule: rule }); replyRules.value.push(rule); toast(t('audience.bot.toasts.replyRuleAdded')); closeModal() }

function translateSyncMetricLabel(label: string) {
  if (label === '全平台信众') return t('audience.sync.metrics.totalAudience')
  if (label === '今日新增同步') return t('audience.sync.metrics.newSyncedToday')
  if (label === '待标签分类') return t('audience.sync.metrics.pendingTagging')
  if (label === '可批量触达') return t('audience.sync.metrics.reachable')
  return label
}

function translateSyncMetricHint(hint?: string) {
  if (!hint) return ''
  if (hint.startsWith('较昨日')) return `${t('audience.sync.metrics.vsYesterday')} ${hint.replace('较昨日', '').trim()}`
  if (hint === '5 个渠道') return t('audience.sync.metrics.fiveChannels')
  if (hint === 'AI 建议可用') return t('audience.sync.metrics.aiSuggestionAvailable')
  if (hint === '活跃信众') return t('audience.sync.metrics.activeAudience')
  return hint
}

function translateAutoGroupTitle(title: string) {
  if (title === '活跃度标签') return t('audience.tag.groups.activity')
  if (title === '兴趣标签') return t('audience.tag.groups.interest')
  if (title === '身份标签') return t('audience.tag.groups.identity')
  return title
}

function displayUserName(user: AudienceUser) {
  if (user.id === 'YT_98213') return t('audience.sync.users.item1.name')
  if (user.id === 'FB_11204') return t('audience.sync.users.item2.name')
  if (user.id === 'TK_55620') return t('audience.sync.users.item3.name')
  return user.name
}

function translateTagName(name: string) {
  const map: Record<string, string> = {
    '重点关注用户': t('audience.tag.manualTags.keyFocus.name'),
    '线下法会预报名': t('audience.tag.manualTags.eventPreRegister.name'),
    '法会常客': t('audience.tag.groupTags.frequentCeremony'),
    '每日打卡': t('audience.tag.groupTags.dailyCheckIn'),
    '潜水用户': t('audience.tag.groupTags.quietUser'),
    '禅修爱好': t('audience.tag.groupTags.meditationInterest'),
    '佛经研习': t('audience.tag.groupTags.scriptureStudy'),
    '义工意向': t('audience.tag.groupTags.volunteerIntent'),
    '捐献者': t('audience.tag.groupTags.donor'),
    '资深志愿者': t('audience.tag.groupTags.seniorVolunteer'),
    '初学者': t('audience.tag.groupTags.beginner'),
    '禅修爱好者': t('audience.tag.defaultTags.tag1'),
    '资深居士': t('audience.tag.defaultTags.tag2'),
    '义工群体': t('audience.tag.defaultTags.tag3'),
    '最近法会参与': t('audience.tag.defaultTags.tag4')
  }
  return map[name] || name
}

function translateAutoRuleTitle(title: string) {
  if (title === '活跃度规则') return t('audience.tag.rules.activityTitle')
  if (title === '兴趣规则') return t('audience.tag.rules.interestTitle')
  if (title === '身份规则') return t('audience.tag.rules.identityTitle')
  return title
}

function translateAutoRuleDesc(desc: string) {
  if (desc.includes('观看、评论、私信和法会参与频次自动分层')) return t('audience.tag.rules.activityDesc')
  if (desc.includes('内容偏好和关键词行为识别')) return t('audience.tag.rules.interestDesc')
  if (desc.includes('供奉、捐献、志愿报名和历史参与记录自动归类')) return t('audience.tag.rules.identityDesc')
  return desc
}

function translateManualTagName(name: string) {
  if (name === '重点关注用户') return t('audience.tag.manualTags.keyFocus.name')
  if (name === '线下法会预报名') return t('audience.tag.manualTags.eventPreRegister.name')
  return name
}

function translateManualTagType(type: string) {
  if (type === '手动标签') return t('audience.tag.newTag.types.manual')
  if (type === '活动标签') return t('audience.tag.newTag.types.activity')
  if (type === '自动标签') return t('audience.tag.newTag.types.auto')
  if (type === '身份标签') return t('audience.tag.newTag.types.identity')
  if (type === '兴趣标签') return t('audience.tag.newTag.types.interest')
  return type
}

function translateRuleType(type: string) {
  if (type === '活跃度规则') return t('audience.tag.rules.activityTitle')
  if (type === '兴趣识别规则') return t('audience.tag.ruleConfig.typeOptions.interest')
  if (type === '身份分层规则') return t('audience.tag.ruleConfig.typeOptions.identity')
  if (type === '手动复核规则') return t('audience.tag.ruleConfig.typeOptions.manualReview')
  return type
}

function translateRuleScan(scan: string) {
  if (scan === '近 30 天跨平台互动') return t('audience.tag.ruleConfig.scanOptions.recent30')
  if (scan === '近 90 天法会与供奉记录') return t('audience.tag.ruleConfig.scanOptions.recent90')
  if (scan === '全部历史内容偏好') return t('audience.tag.ruleConfig.scanOptions.allHistory')
  return scan
}

function translateTagScan(scan: string) {
  if (scan === '全部信众资料') return t('audience.tag.newTag.scanOptions.allAudience')
  if (scan === '近 30 天互动记录') return t('audience.tag.newTag.scanOptions.recent30')
  if (scan === '法会报名与供奉记录') return t('audience.tag.newTag.scanOptions.eventsAndOfferings')
  if (scan === 'AI 内容偏好识别') return t('audience.tag.newTag.scanOptions.aiPreference')
  return scan
}

function translatePushMetricLabel(label: string) {
  if (label === '今日发送') return t('audience.push.metrics.sentToday')
  if (label === '待发送任务') return t('audience.push.metrics.pendingTasks')
  if (label === '平均点击率') return t('audience.push.metrics.avgClickRate')
  if (label === '转化订阅数') return t('audience.push.metrics.convertedSubscribers')
  return label
}

function translatePushTaskType(type: string) {
  if (type === '即时推送') return t('audience.push.types.instant')
  if (type === '定时推送') return t('audience.push.types.scheduled')
  return type
}

function translatePushTaskStatus(status: string) {
  if (status === '发送完毕') return t('audience.push.status.sentDone')
  if (status === '待发送') return t('audience.push.status.pending')
  return status
}

function translateConfigMetricLabel(label: string) {
  if (label === '总配置数') return t('audience.push.config.metrics.totalConfigs')
  if (label === '启用中') return t('audience.push.config.metrics.enabled')
  if (label === '已禁用') return t('audience.push.config.metrics.disabled')
  if (label === '最近运行') return t('audience.push.config.metrics.lastRun')
  if (label === '预计影响人数') return t('audience.push.config.metrics.estimatedAudience')
  return label
}

function translateBotMetricLabel(label: string) {
  if (label === '今日响应次数') return t('audience.bot.metrics.responsesToday')
  if (label === '平均响应时间') return t('audience.bot.metrics.avgResponseTime')
  if (label === '解决问题率') return t('audience.bot.metrics.resolutionRate')
  return label
}

function translateReplyMatch(match: string) {
  if (match === REPLY_MATCH_FUZZY) return t('audience.bot.replyRule.match.fuzzy')
  if (match === REPLY_MATCH_EXACT) return t('audience.bot.replyRule.match.exact')
  if (match === REPLY_MATCH_SEMANTIC) return t('audience.bot.replyRule.match.semantic')
  if (match === '模糊匹配') return t('audience.bot.replyRule.match.fuzzy')
  if (match === '精确匹配') return t('audience.bot.replyRule.match.exact')
  if (match === '语义匹配') return t('audience.bot.replyRule.match.semantic')
  return match
}

function normalizeReplyMatch(match: string) {
  if (match === REPLY_MATCH_FUZZY || match === '模糊匹配') return REPLY_MATCH_FUZZY
  if (match === REPLY_MATCH_EXACT || match === '精确匹配') return REPLY_MATCH_EXACT
  if (match === REPLY_MATCH_SEMANTIC || match === '语义匹配') return REPLY_MATCH_SEMANTIC
  return match
}

function normalizeBotFollowCondition(condition: string) {
  if (condition === BOT_FOLLOW_INTERACTION_FREQUENCY || condition === '互动频率 > 5 次/周') return BOT_FOLLOW_INTERACTION_FREQUENCY
  if (condition === BOT_FOLLOW_FIRST_DONATION || condition === '完成首次捐献后') return BOT_FOLLOW_FIRST_DONATION
  if (condition === BOT_FOLLOW_REGISTERED_OVER_YEAR || condition === '注册时间超过 1 年') return BOT_FOLLOW_REGISTERED_OVER_YEAR
  return condition
}

function normalizeBotConfig(config: typeof mockBotConfig) {
  return { ...config, followCondition: normalizeBotFollowCondition(config.followCondition) }
}

function normalizeReplyRules(rules: typeof mockReplyRules) {
  return rules.map((rule) => ({ ...rule, match: normalizeReplyMatch(rule.match) }))
}

function translateBotReplyKeywords(keywords: string) {
  if (keywords === '阿弥陀佛, 你好, 早上好') return t('audience.bot.autoReply.samples.greeting.keywords')
  if (keywords === '地址, 法会, 怎么去') return t('audience.bot.autoReply.samples.location.keywords')
  return keywords
}

function translateBotReplyContent(reply: string) {
  if (reply === '阿弥陀佛，同修，愿你今日法喜充满。') return t('audience.bot.autoReply.samples.greeting.reply')
  if (reply === '本寺院地址位于... 您可以乘坐... [发送地址位置卡片]') return t('audience.bot.autoReply.samples.location.reply')
  return reply
}

function translateTriggerEvent(event: string) {
  if (event === '新信众关注') return t('audience.push.auto.trigger.events.follow')
  if (event === '首次在线供奉') return t('audience.push.auto.trigger.events.donation')
  if (event === '线下活动报名') return t('audience.push.auto.trigger.events.offlineSignup')
  return event
}

function displayGender(gender: string) {
  if (gender === '男') return t('audience.sync.filters.genders.male')
  if (gender === '女') return t('audience.sync.filters.genders.female')
  if (gender === '未知') return t('audience.sync.filters.genders.unknown')
  return gender
}

function displayTag(tag: string) {
  return translateTagName(tag)
}
</script>

<style scoped>
.btn-primary { background: #8C7355; color: white; }
.btn-primary:hover { background: #725D44; }
.btn-outline { border: 1px solid #D4C6A9; color: #8C7355; }
.btn-outline:hover { background: #F0EDE5; }
.form-label { display: block; font-size: 12px; color: #9CA3AF; margin-bottom: 8px; }
.form-input { width: 100%; background: #F9F8F4; border: 1px solid #E5E1D8; border-radius: 10px; padding: 12px 16px; outline: none; font-size: 14px; }
.form-input:focus { border-color: #8C7355; }
.wizard-input { width: 100%; background: white; border-bottom: 1px solid #E5E1D8; padding: 16px 0; outline: none; }
.wizard-input:focus { border-color: #8C7355; }
.page-btn { width: 32px; height: 32px; border: 1px solid #E5E1D8; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
.icon-btn { padding: 6px; color: #9CA3AF; transition: color .2s; }
.icon-btn:hover { color: #8C7355; }
.back-btn { width: 40px; height: 40px; border-radius: 999px; background: white; border: 1px solid #E5E1D8; display: flex; align-items: center; justify-content: center; color: #9CA3AF; }
.back-btn:hover { color: #8C7355; }
.mini-action { font-size: 10px; color: #8C7355; font-weight: 700; }
.mini-danger { font-size: 10px; color: #EF4444; font-weight: 700; }
.limit-box { padding: 24px; background: white; border: 2px solid #E5E1D8; border-radius: 28px; display: flex; align-items: center; justify-content: space-between; font-size: 14px; font-weight: 700; }
.limit-input { width: 64px; background: #F9F8F4; border: 1px solid #E5E1D8; border-radius: 12px; padding: 8px; text-align: center; color: #8C7355; }
</style>