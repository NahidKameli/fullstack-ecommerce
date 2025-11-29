import { useRef, useEffect, useCallback, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import Quill from "quill";
import api from "../utils/api";

function ArticleManageModal({
  formData,
  setFormData,
  isModalOpen,
  onClose,
  editId,
  modalError,
  handleSubmit,
  handleFileChange,
}) {
  const quillRef = useRef(null);
  const fileInputRef = useRef(null);
  const observerRef = useRef(null);
  const debounceRef = useRef(null);
  const [isEditorReady, setIsEditorReady] = useState(false);
  const blotRegisteredRef = useRef(false);
  const quillInstanceRef = useRef(null);

  // ✅ Custom Image Blot
  useEffect(() => {
    if (blotRegisteredRef.current) return;

    const Parchment = Quill.import('parchment');

    class CustomImage extends Parchment.Embed {
      static blotName = 'image';
      static tagName = 'img';

      static create(value) {
        let node = super.create();
        const src = typeof value === 'string' ? value : (value.src || value.image || '');
        node.setAttribute('src', src);
        
        // ✅ استایل centering - بدون pointer-events
        node.style.cssText = `
          display: block !important;
          margin: 20px auto !important;
          max-width: 100% !important;
          height: auto !important;
          border-radius: 8px !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
        `;
        
        return node;
      }

      static value(node) {
        return node.getAttribute('src');
      }
    }

    Quill.register(CustomImage, true);
    blotRegisteredRef.current = true;
    console.log("🖼️ Custom Image Blot registered successfully");
  }, []);

  // ✅ Function to apply styles to all images
  const applyImageStyles = useCallback(() => {
    const quill = quillInstanceRef.current || quillRef.current?.getEditor();
    if (!quill || !quill.root) return;

    const images = quill.root.querySelectorAll('img');
    let appliedCount = 0;
    images.forEach(img => {
      if (!img.getAttribute('data-styled')) {
        img.setAttribute('data-styled', 'true');
        img.style.cssText = `
          display: block !important;
          margin: 20px auto !important;
          max-width: 100% !important;
          height: auto !important;
          border-radius: 8px !important;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
        `;
        appliedCount++;
        console.log("🖼️ Style applied to image:", img.src);
      }
    });
    console.log(`🖼️ Total images styled in this call: ${appliedCount}`);
  }, []);

  // ✅ Debounce function
  const debounce = useCallback((func, wait) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(func, wait);
  }, []);

  // ✅ پریویو عکس کاور
  useEffect(() => {
    if (editId && formData.image && !formData.imagePreview) {
      const imageUrl = formData.image.startsWith('http') 
        ? formData.image 
        : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${formData.image}`;
      
      setFormData(prev => ({
        ...prev,
        imagePreview: imageUrl
      }));
    }
  }, [editId, formData.image]);

  // ✅ handleContentChange
  const handleContentChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      content: value,
    }));
  };

  // ✅ آپلود تصویر
  const handleContentImageUpload = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;

      showNotification("⏳ در حال آپلود...", "info");

      try {
        const imgFormData = new FormData();
        imgFormData.append("image", file);

        console.log("📤 آپلود عکس...");
        const response = await api.post("/admin/articles/upload-image", imgFormData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const imageUrl = response.data.url;
        console.log("✅ آپلود موفق:", imageUrl);

        const fullImageUrl = imageUrl.startsWith('http') 
          ? imageUrl 
          : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${imageUrl}`;

        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const range = quill.getSelection(true);
        
        quill.insertEmbed(range.index, "image", fullImageUrl);
        quill.insertText(range.index + 1, '\n');
        quill.setSelection(range.index + 2);

        showNotification("✅ تصویر آپلود شد", "success");
      } catch (error) {
        console.error("❌ خطا:", error);
        showNotification("❌ خطا در آپلود", "error");
      }
    };

    input.click();
  };

  // ✅ addImageWrappers
  const addImageWrappers = useCallback(() => {
    const quill = quillInstanceRef.current || quillRef.current?.getEditor();
    if (!quill || !quill.root) return;

    const editor = quill.root;
    if (!editor) return;

    const images = editor.querySelectorAll('img:not([data-wrapped])');

    images.forEach(img => {
      if (img.closest('.quill-image-wrapper') || img.getAttribute('data-wrapped')) return;

      console.log("🖼️ اضافه کردن wrapper به:", img.src);

      img.setAttribute('data-wrapped', 'true');

      const wrapper = document.createElement('div');
      wrapper.className = 'quill-image-wrapper';
      wrapper.style.cssText = `
        position: relative;
        display: block;
        width: 100%;
        max-width: 800px;
        margin: 0 auto;
        text-align: center;
        padding: 10px 0;
        clear: both;
      `;

      const parent = img.parentNode;
      parent.insertBefore(wrapper, img);
      wrapper.appendChild(img);

      const deleteBtn = document.createElement('button');
      deleteBtn.innerHTML = '🗑️';
      deleteBtn.type = 'button';
      deleteBtn.className = 'image-delete-btn';
      deleteBtn.style.cssText = `
        position: absolute;
        top: -10px;
        right: -10px;
        background: #ef4444;
        color: white;
        border: none;
        border-radius: 50%;
        width: 36px;
        height: 36px;
        cursor: pointer;
        opacity: 0;
        transition: opacity 0.2s;
        font-size: 18px;
        z-index: 100;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      `;

      wrapper.addEventListener('mouseenter', () => {
        deleteBtn.style.opacity = '1';
      });

      wrapper.addEventListener('mouseleave', () => {
        deleteBtn.style.opacity = '0';
      });

      deleteBtn.addEventListener('mouseenter', () => {
        deleteBtn.style.opacity = '1';
      });

      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const q = quillInstanceRef.current || quillRef.current?.getEditor();
        if (!q) return;

        const delta = q.getContents();
        let imageIndex = -1;
        delta.ops.forEach((op, idx) => {
          if (op.insert && op.insert.image === img.src) {
            imageIndex = idx;
          }
        });

        if (imageIndex !== -1) {
          q.deleteText(imageIndex, 1);
          q.setSelection(imageIndex, 0);
        }

        if (wrapper.parentNode) {
          wrapper.parentNode.removeChild(wrapper);
        }
      });

      wrapper.appendChild(deleteBtn);
    });
  }, [isEditorReady]);

  // ✅ Set editor ready
  useEffect(() => {
    if (!isModalOpen) {
      setIsEditorReady(false);
      quillInstanceRef.current = null;
      return;
    }

    const timer = setTimeout(() => {
      const q = quillRef.current?.getEditor();
      if (q) {
        quillInstanceRef.current = q;
        setIsEditorReady(true);
        console.log("🖼️ Editor fully ready");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [isModalOpen]);

  // ✅ Setup text-change listener
  useEffect(() => {
    if (!isEditorReady || !quillInstanceRef.current) return;

    const quill = quillInstanceRef.current;
    if (!quill.root) return;

    const initialApply = setTimeout(() => {
      applyImageStyles();
    }, 100);

    const handler = () => {
      debounce(applyImageStyles, 100);
    };

    quill.on('text-change', handler);
    quill.on('selection-change', handler);

    const extraApply = setTimeout(applyImageStyles, 1000);

    return () => {
      clearTimeout(initialApply);
      clearTimeout(extraApply);
      quill.off('text-change', handler);
      quill.off('selection-change', handler);
    };
  }, [isEditorReady, applyImageStyles, debounce]);

  // ✅ Initial wrappers
  useEffect(() => {
    if (!isModalOpen || !editId || !isEditorReady) return;

    const initialTimer = setTimeout(() => {
      console.log("🖼️ Initial wrappers for edit");
      addImageWrappers();
    }, 300);

    return () => clearTimeout(initialTimer);
  }, [isModalOpen, editId, isEditorReady, addImageWrappers]);

  // ✅ Observer
  useEffect(() => {
    if (!isModalOpen || !isEditorReady) return;

    const setupObserver = () => {
      if (observerRef.current) return;

      const quill = quillInstanceRef.current;
      if (!quill || !quill.root) return;

      const editor = quill.root;

      observerRef.current = new MutationObserver((mutations) => {
        const hasNewImage = mutations.some(mutation => 
          mutation.addedNodes.length > 0 && 
          Array.from(mutation.addedNodes).some(node => 
            node.tagName === 'IMG' || 
            (node.nodeType === 1 && node.querySelector && node.querySelector('img'))
          )
        );
        
        if (hasNewImage) {
          console.log("🖼️ New image detected");
          applyImageStyles();
          debounce(addImageWrappers, 200);
        }
      });
      
      observerRef.current.observe(editor, {
        childList: true,
        subtree: true
      });
    };

    setupObserver();

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [isModalOpen, isEditorReady, debounce, addImageWrappers, applyImageStyles]);

  const showNotification = (message, type = "info") => {
    const notification = document.createElement("div");
    const bgColor = type === "error" ? "bg-red-500" : type === "info" ? "bg-blue-500" : "bg-green-500";
    notification.className = `fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-white z-50 ${bgColor}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const modules = {
    toolbar: {
      container: [
        [{ header: [2, 3, false] }],
        ["bold", "italic", "underline"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ align: [] }],
        ["link", "image"],
        ["clean"],
      ],
      handlers: {
        image: handleContentImageUpload,
      },
    },
    clipboard: {
      matchVisual: false
    }
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "list",
    "link",
    "image",
    "align",
  ];

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append("title", formData.title);
      formDataToSend.append("summary", formData.summary || "");
      formDataToSend.append("content", formData.content);

      if (formData.imageFile) {
        formDataToSend.append("coverImage", formData.imageFile);
      }

      console.log("📤 Sending FormData");
      
      await handleSubmit(formDataToSend, editId);

      console.log("✅ Submit successful!");
      onClose();
    } catch (error) {
      console.error("❌ Submit failed:", error);
    }
  };

  if (!isModalOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white p-6 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
          {editId ? "✏️ ویرایش مقاله" : "+ افزودن مقاله"}
        </h3>

        <form onSubmit={onSubmitHandler} className="space-y-4 text-2xl">
          <div>
            <label className="block text-gray-700 mb-1">
              عنوان <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title || ""}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="عنوان مقاله"
              className="w-full px-3 py-2 text-gray-600 rounded-lg border"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">
              خلاصه <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="3"
              value={formData.summary || ""}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="خلاصه مقاله"
              className="w-full px-3 py-2 text-gray-600 rounded-lg border resize-none overflow-auto"
              required
              style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap', direction: 'rtl', textAlign: 'right' }}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-1">
              تصویر کاور (اختیاری)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full px-4 py-2 text-gray-600 rounded-lg border"
            />

            {(formData.imagePreview || formData.image) && (
              <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
                <img
                  src={
                    formData.imagePreview || 
                    (formData.image?.startsWith('http') 
                      ? formData.image 
                      : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${formData.image}`)
                  }
                  alt="Preview"
                  className="w-20 h-20 object-cover rounded-lg shadow-sm"
                  onError={(e) => {
                    console.error('Image load error:', e.target.src);
                    e.target.src = 'https://via.placeholder.com/150';
                  }}
                />
                <span className="text-gray-600 text-base flex-1">
                  {formData.imageFile ? formData.imageFile.name : 'تصویر فعلی'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                    setFormData((prev) => ({
                      ...prev,
                      image: null,
                      imageFile: null,
                      imagePreview: "",
                    }));
                  }}
                  className="text-red-600 hover:text-red-800 text-2xl font-bold"
                >
                  🗑️
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-2xl">
              محتوای مقاله <span className="text-red-500">*</span>
            </label>
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={formData.content || ""}
              onChange={handleContentChange}
              modules={modules}
              formats={formats}
              className="bg-white article-quill-editor"
              placeholder="محتوای مقاله..."
            />
          </div>

          {modalError && (
            <div className="text-center text-red-500 text-lg bg-red-100 p-3 rounded-lg">
              ❌ {modalError}
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 text-white py-3 rounded-lg hover:from-blue-700 hover:to-blue-900 transition text-lg font-semibold"
            >
              {editId ? "✏️ به‌روزرسانی" : "+ افزودن"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-800 py-3 rounded-lg hover:bg-gray-400 transition text-lg font-semibold"
            >
              ❌ لغو
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ArticleManageModal;
