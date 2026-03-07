# Heritage Club Website Setup

## ✅ Changes Completed

Your home page has been successfully transformed into a **Heritage Club website** with a spiritual and professional design!

### What Was Changed:

1. **Hero Section**
   - ✅ Replaced "Connect. Create. Celebrate." with "Heritage Club"
   - ✅ Added subtitle: "Faith • Culture • Service"
   - ✅ Added Christian quote: "Let all that you do be done in love." — 1 Corinthians 16:14
   - ✅ Updated description to: "A community celebrating faith, heritage, service, and spiritual growth."

2. **Buttons**
   - ✅ "Explore Events" → "Explore Heritage Activities"
   - ✅ "Find Clubs" → "Join the Heritage Club"

3. **Visual Design**
   - ✅ Full-width hero section with background image support
   - ✅ Dark overlay (75% opacity) for text readability
   - ✅ Spiritual color theme: Deep blue background, gold/amber accents, white text
   - ✅ Professional layout matching your reference image
   - ✅ Responsive design maintained

4. **Other Sections**
   - ✅ Updated clubs section title: "Our Heritage Activities"
   - ✅ Updated CTA section with spiritual messaging

## 🖼️ Next Step: Add Your Church Background Image

### Option 1: Quick Setup (Recommended)

1. **Find your church/heritage image** (the one you want as the hero background)
2. **Rename it to:** `bethesda.jpg`
3. **Place it in:** `C:\Users\HP\CampusSync\frontend\public\`

That's it! The image will automatically appear as the hero background.

### Option 2: Use a Different Image Name

If you want to use a different filename:

1. Place your image in `frontend/public/`
2. Open `frontend/src/pages/students/home.tsx`
3. Find line ~263: `backgroundImage: 'linear-gradient(...), url('/bethesda.jpg')'`
4. Replace `bethesda.jpg` with your filename (e.g., `church.jpg`, `heritage-building.jpg`)

### Image Recommendations:

- **Format:** JPG, PNG, or WebP
- **Size:** 1920x1080px or larger (for quality)
- **File size:** Under 500KB (optimize for web)
- **Content:** Church building, heritage site, or spiritual imagery
- **Lighting:** Well-lit scenes work best with the dark overlay

## 🎨 Optional Customizations

### Change the Overlay Darkness

In `home.tsx` (line ~263), adjust the overlay opacity:

```javascript
// Current: 75% dark overlay
backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.75)), url('/bethesda.jpg')`

// Lighter (50%):
backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.5), rgba(15, 23, 42, 0.5)), url('/bethesda.jpg')`

// Darker (85%):
backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.85), rgba(15, 23, 42, 0.85)), url('/bethesda.jpg')`
```

### Change the Gold/Amber Color

The gold accent color is set as `amber-500` and `amber-600` in Tailwind classes.

To change to a different color:
- Replace `amber-` with `yellow-`, `orange-`, `gold-`, or any Tailwind color
- Example: `className="text-yellow-400"` or `className="bg-orange-500"`

### Change the Quote

In `home.tsx` (around line ~272), replace the quote:

```jsx
<p className="text-lg md:text-xl italic text-white/90 font-light">
  "Your new quote here"
</p>
<p className="text-sm md:text-base text-amber-300 mt-2 font-medium">
  — Bible Reference or Author
</p>
```

## 🚀 Running the Application

```bash
cd C:\Users\HP\CampusSync\frontend
npm run dev
```

Then open: `http://localhost:5173`

## 📸 Expected Result

Your home page should now look like:

- **Header:** Heritage Club with gold "Faith • Culture • Service"
- **Quote:** Christian verse in white italic text
- **Background:** Your church image with dark overlay
- **Buttons:** Gold primary button + white outline button
- **Overall feel:** Professional, spiritual, and modern

## 🆘 Troubleshooting

**Image not showing?**
1. Make sure the image is in `frontend/public/` folder
2. Check the filename matches exactly (case-sensitive)
3. Clear browser cache (Ctrl+Shift+R)
4. Check browser console for errors (F12)

**Colors not right?**
- The colors are defined using Tailwind CSS utility classes
- Main colors: `slate-900` (dark blue), `amber-500` (gold), `white` (text)

**Layout broken?**
- Make sure you're running the latest version
- Check console for errors
- Verify all imports are correct

## 📝 Files Modified

- `frontend/src/pages/students/home.tsx` - Main home page component
- Removed unused imports (Sparkles, Zap, Badge)
- Updated hero section with full-width background
- Changed all text content to Heritage Club theme
- Applied spiritual color scheme

---

**Need help?** If something isn't working as expected, check the browser console (F12) for error messages.
