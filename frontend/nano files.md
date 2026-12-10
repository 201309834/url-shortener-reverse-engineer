# Nano Files

---

## css/style.css

```css
* { /* apply these styles to every element on the page */
  margin: 0; /* removes default spacing outside every element */
  padding: 0; /* removes default spacing inside every element */
  box-sizing: border-box; /* makes width/height include padding and border — prevents layout surprises */
}
body { /* styles for the entire page body */
  font-family: sans-serif; /* sets the font for the whole page */
  background: #f0f2f5; /* light grey background color */
  display: flex; /* turns body into a flexbox container */
  justify-content: center; /* centers content horizontally */
  align-items: center; /* centers content vertically */
  min-height: 100vh; /* makes body at least the full height of the screen */
}
.container { /* styles the white card in the center of the page */
  background: white; /* white card background */
  padding: 40px; /* 40px of space inside the card on all sides */
  border-radius: 12px; /* rounds the corners of the card */
  box-shadow: 0 4px 20px rgba(0,0,0,0.1); /* adds a soft shadow around the card */
  width: 100%; /* card takes full width of its space */
  max-width: 500px; /* but never wider than 500px */
}
h1 { /* styles the main heading */
  font-size: 28px; /* sets the heading text size */
  margin-bottom: 8px; /* adds space below the heading */
  color: #1a1a2e; /* dark navy color for the heading text */
}
p { /* styles the description paragraph */
  color: #666; /* medium grey color for the description text */
  margin-bottom: 24px; /* adds space below the paragraph */
}
.form { /* styles the wrapper around the input and button */
  display: flex; /* puts the input and button side by side */
  gap: 8px; /* adds 8px of space between the input and button */
}
input { /* styles the text input field */
  flex: 1; /* input grows to fill all available space, button stays its natural size */
  padding: 10px 14px; /* 10px top/bottom, 14px left/right */
  border: 1px solid #ccc; /* thin light grey border around the input */
  border-radius: 8px; /* rounds the corners of the input field */
  font-size: 14px; /* sets the text size inside the input */
}
button { /* styles all buttons on the page */
  padding: 10px 20px; /* 10px top/bottom, 20px left/right */
  background: #4f46e5; /* indigo/purple button color */
  color: white; /* white text on the button */
  border: none; /* removes the default browser border on buttons */
  border-radius: 8px; /* rounds the corners of the button */
  cursor: pointer; /* changes mouse cursor to a hand when hovering over the button */
  font-size: 14px; /* sets the text size inside the button */
}
button:hover { /* styles the button when the mouse hovers over it */
  background: #4338ca; /* slightly darker purple when hovered */
}
.error { /* styles the error message box */
  color: #dc2626; /* red text for error messages */
  margin-top: 12px; /* adds space above the error message */
  font-size: 14px; /* sets the text size of the error message */
}
.result { /* styles the box that shows the shortened URL */
  margin-top: 24px; /* adds space above the result box */
  padding: 16px; /* 16px of space inside the result box */
  background: #f8f8ff; /* very light purple/white background for the result box */
  border-radius: 8px; /* rounds the corners of the result box */
  display: flex; /* puts the link and copy button side by side */
  align-items: center; /* vertically centers the link and button */
  justify-content: space-between; /* pushes the link to the left and button to the right */
}
.hidden { /* hides any element that has this class */
  display: none; /* removes the element from view entirely */
}
```

---

## js/app.js

```js
const btn = document.getElementById('shortenBtn'); /* grabs the Shorten button from the HTML */
const input = document.getElementById('urlInput'); /* grabs the text input field from the HTML */
const errorMsg = document.getElementById('errorMsg'); /* grabs the error message box from the HTML */
const result = document.getElementById('result'); /* grabs the result box from the HTML */
const shortUrl = document.getElementById('shortUrl'); /* grabs the anchor tag where the short URL will go */
btn.addEventListener('click', async function() { /* listens for a click on the Shorten button */
  const url = input.value.trim(); /* reads what the user typed and removes extra spaces */
  errorMsg.textContent = ''; /* clears any previous error message */
  errorMsg.classList.add('hidden'); /* hides the error box */
  result.classList.add('hidden'); /* hides the result box */
  if (!url) { /* if the input is empty */
    errorMsg.textContent = 'Please enter a URL'; /* show this message */
    errorMsg.classList.remove('hidden'); /* make the error box visible */
    return; /* stop here, don't send the request */
  }
  try { /* try to send the request — if anything breaks, catch block handles it */
    const response = await fetch('http://localhost:3000/shorten', { /* sends a POST request to the API */
      method: 'POST', /* POST means we are sending data */
      headers: { 'Content-Type': 'application/json' }, /* tells the API we are sending JSON */
      body: JSON.stringify({ url: url }) /* converts the URL into JSON and sends it */
    });
    const data = await response.json(); /* reads the response from the API as JSON */
    if (!response.ok) { /* if the API returned an error */
      errorMsg.textContent = data.error || 'Something went wrong'; /* show the error message */
      errorMsg.classList.remove('hidden'); /* make the error box visible */
      return; /* stop here */
    }
    shortUrl.href = data.short_url; /* sets the href of the link to the shortened URL */
    shortUrl.textContent = data.short_url; /* sets the visible text to the shortened URL */
    result.classList.remove('hidden'); /* shows the result box */
    input.value = ''; /* clears the input field after a successful shorten */
  } catch (err) { /* if the server is unreachable */
    errorMsg.textContent = 'Something went wrong, please try again'; /* show a friendly message */
    errorMsg.classList.remove('hidden'); /* make the error box visible */
  }
});
document.getElementById('copyBtn').addEventListener('click', function() { /* listens for a click on the Copy button */
  navigator.clipboard.writeText(shortUrl.href); /* copies the short URL to the clipboard */
});
```
