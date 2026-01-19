// Local translation system - no API calls needed
let currentLanguage = 'en';

const localTranslations = {
  en: {
    "nav": {
      "data_management": "Data Management",
      "calculations": "Calculations",
      "settings": "Settings"
    },
    "buttons": {
      "download_template": "Download Template",
      "upload_file": "Upload File",
      "calculate_commission": "Calculate Commission",
      "calculate_tax": "Calculate Tax",
      "download_results": "Download Result Spreadsheet"
    },
    "messages": {
      "file_uploaded_success": "File Uploaded Successfully",
      "format_error": "Format Error",
      "calculation_unavailable": "Calculation service unavailable - please try again later",
      "network_unstable": "Network Unstable",
      "no_internet": "No Internet Connection",
      "file_downloading": "Downloading..."
    },
    "labels": {
      "schema_type": "Schema Type",
      "type_a": "Type A",
      "type_b": "Type B",
      "language": "Language",
      "theme": "Theme",
      "dark": "Dark",
      "light": "Light"
    },
    "titles": {
      "app_title": "Payroll & Commission Manager",
      "data_management": "Data Management",
      "calculations": "Calculations",
      "results": "Results"
    },
    "errors": {
      "invalid_email": "Invalid email format",
      "invalid_sales_amount": "Contains text (numbers only)",
      "invalid_group": "Invalid value (allowed: 1,2,3)"
    }
  },
  "zh-TW": {
    "nav": {
      "data_management": "數據管理",
      "calculations": "計算",
      "settings": "設置"
    },
    "buttons": {
      "download_template": "下載模板",
      "upload_file": "上傳文件",
      "calculate_commission": "計算佣金",
      "calculate_tax": "計算薪資稅",
      "download_results": "下載試算表"
    },
    "messages": {
      "file_uploaded_success": "文件上傳成功",
      "format_error": "格式錯誤",
      "calculation_unavailable": "計算服務不可用 - 請稍後重試",
      "network_unstable": "網絡不穩定",
      "no_internet": "無互聯網連接",
      "file_downloading": "下載中..."
    },
    "labels": {
      "schema_type": "模式類型",
      "type_a": "類型 A",
      "type_b": "類型 B",
      "language": "語言",
      "theme": "主題",
      "dark": "深色",
      "light": "淺色"
    },
    "titles": {
      "app_title": "薪資與佣金管理器",
      "data_management": "數據管理",
      "calculations": "計算",
      "results": "結果"
    },
    "errors": {
      "invalid_email": "電子郵件格式無效",
      "invalid_sales_amount": "包含文本（僅限數字）",
      "invalid_group": "值無效（允許 1,2,3）"
    }
  }
};

export const initTranslations = () => {
  // No longer needed - translations are local
};

export const setLanguage = (lang) => {
  if (localTranslations[lang]) {
    currentLanguage = lang;
  }
};

export const t = (key) => {
  const keys = key.split('.');
  let value = localTranslations[currentLanguage];
  
  for (const k of keys) {
    value = value?.[k];
    if (!value) return key;
  }
  
  return value || key;
};

export const getLanguage = () => currentLanguage;
