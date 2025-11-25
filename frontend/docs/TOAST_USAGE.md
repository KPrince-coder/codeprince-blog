# Toast Notification System - Usage Guide

## Quick Start

### Basic Usage

```javascript
import { useToast } from "../contexts/ToastContext";

function MyComponent() {
  const toast = useToast();

  const handleSuccess = () => {
    toast.success("Operation completed successfully!");
  };

  const handleError = () => {
    toast.error("Something went wrong");
  };

  return <button onClick={handleSuccess}>Show Toast</button>;
}
```

## API Reference

### useToast Hook

The `useToast()` hook provides the following methods:

#### `toast.success(message, options)`

Shows a success toast with a green checkmark icon.

```javascript
toast.success("User created successfully!");
toast.success("Settings saved", { duration: 3000 });
toast.success("Upload complete", { title: "Success" });
```

#### `toast.error(message, options)`

Shows an error toast with a red X icon.

```javascript
toast.error("Failed to save changes");
toast.error("Network error", { duration: 0 }); // Persistent toast
```

#### `toast.warning(message, options)`

Shows a warning toast with a yellow alert icon.

```javascript
toast.warning("Your session will expire soon");
toast.warning("Unsaved changes", { title: "Warning" });
```

#### `toast.info(message, options)`

Shows an info toast with a blue info icon.

```javascript
toast.info("New features available");
toast.info("Processing your request...", { duration: 2000 });
```

#### `toast.show(options)`

Shows a custom toast with full options.

```javascript
toast.show({
  message: "Custom notification",
  type: "success",
  title: "Custom Title",
  duration: 5000,
});
```

#### `toast.dismiss(id)`

Manually dismiss a toast by its ID.

```javascript
const toastId = toast.info("Processing...", { duration: 0 });
// Later...
toast.dismiss(toastId);
```

## Options

All toast methods accept an optional `options` object:

| Option     | Type   | Default  | Description                                               |
| ---------- | ------ | -------- | --------------------------------------------------------- |
| `message`  | string | -        | Toast message (required)                                  |
| `type`     | string | `'info'` | Toast type: `'success'`, `'error'`, `'warning'`, `'info'` |
| `title`    | string | -        | Optional toast title                                      |
| `duration` | number | `5000`   | Auto-dismiss duration in ms (0 for persistent)            |

## Real-World Examples

### Form Submission

```javascript
const handleSubmit = async (data) => {
  try {
    await api.createPost(data);
    toast.success("Post published successfully!", {
      title: "Success",
      duration: 4000,
    });
  } catch (error) {
    toast.error(error.message || "Failed to publish post", {
      title: "Error",
    });
  }
};
```

### File Upload Progress

```javascript
const handleUpload = async (file) => {
  const toastId = toast.info("Uploading file...", { duration: 0 });

  try {
    await uploadFile(file);
    toast.dismiss(toastId);
    toast.success("File uploaded successfully!");
  } catch (error) {
    toast.dismiss(toastId);
    toast.error("Upload failed. Please try again.");
  }
};
```

### User Invitation (Admin)

```javascript
const handleInviteUser = async (email, role) => {
  try {
    await inviteUserByEmail(email, role);
    toast.success(`Invitation sent to ${email}`, {
      title: "User Invited",
      duration: 6000,
    });
  } catch (error) {
    if (error.code === "user_already_exists") {
      toast.warning("This user already exists");
    } else {
      toast.error("Failed to send invitation");
    }
  }
};
```

### Multiple Operations

```javascript
const handleBulkDelete = async (ids) => {
  toast.info(`Deleting ${ids.length} items...`, { duration: 0 });

  try {
    await bulkDelete(ids);
    toast.success(`${ids.length} items deleted successfully`);
  } catch (error) {
    toast.error("Some items could not be deleted");
  }
};
```

## Features

✅ **Auto-dismiss**: Toasts automatically dismiss after a configurable duration  
✅ **Progress bar**: Visual indication of remaining time  
✅ **Stacking**: Multiple toasts stack vertically  
✅ **Animations**: Smooth slide-in/slide-out animations  
✅ **Manual dismiss**: Click X button or programmatically dismiss  
✅ **Persistent toasts**: Set duration to 0 for manual-only dismiss  
✅ **Accessibility**: Proper ARIA labels and keyboard support  
✅ **Type safety**: Strong TypeScript support (if using TS)  
✅ **Responsive**: Works on all screen sizes

## Styling

Toasts use Tailwind CSS classes and can be customized by modifying the `Toast.jsx` component. The toast container is positioned at `top-right` by default but can be changed in `ToastContext.jsx`:

```javascript
// Change position in ToastContext.jsx
<div className="fixed bottom-4 left-4 z-50 space-y-3">
  {/* Toasts will appear bottom-left */}
</div>
```

## Best Practices

1. **Keep messages concise**: Users should understand at a glance
2. **Use appropriate types**: Match the type to the message severity
3. **Don't overuse**: Too many toasts can be overwhelming
4. **Set appropriate durations**: Errors may need longer display time
5. **Provide context**: Use titles for important notifications
6. **Handle errors gracefully**: Always use try-catch with toast feedback

## Migration from AlertDialog

**Before (AlertDialog):**

```javascript
setAlert({
  show: true,
  title: "Success",
  message: "User created successfully",
  type: "success",
});
```

**After (Toast):**

```javascript
toast.success("User created successfully", { title: "Success" });
```

Much cleaner and non-blocking!
