### About me page

1. Remove the first and section section, About Me and above card

- should look like this - https://dribbble.com/shots/23527351-Genshin-Impact-Website-Concept
  Two section (refer the gif and the images), let images be same for now, but make image dynamic such another can be changed easily
  have card scroll, on scroll inside card the image should swap
  have the manual option above in top right (same as image), so one can click and see the result

#### First Content

`Nagaveni Nayak`
`Exploring...`
`Unboxing and Understanding as I travel through tech verse`

#### Second Content

`Software engineer with a passion for building web applications and mobile applications. Loves to architecture system while exploring new technologies.`
`Has Bachelor Degree in Electronics and Communication Engineering from Dr. AIT, banglore`

Do not remove the about code or any code, just comment them out.
The new about should be created in new file inside Overview --> About_Me.tsx

<!-- ### Projects page

Remove the existing code and add this way (comment out the code, keep the file)
Create a new file Overview --> Projects_Gallery.tsx

Reference https://act.hoyoverse.com/puzzle/hk4e/pz_uqJ_R_Dbh9/index.html (Game Feature tab)

1. Keep five cards by default, make it dynamic such addition or removal of cards is possible with number
2. Keep content in the Constant file and use them
3. Have left and right arrow similar but follow the color pattern of the portfolio
4. On click of the card, it will redirect
5. Card should follow same pattern as the reference html, with title at top and small 2-3 lines description below it
6. Below description mention the tools used in smaller font than description (ex: css, html, js)
7. have below button same as reference html, but the color should be compatible with the portfolio
8. The card should be responsive
9. Card should scroll horizontally dynamically based on timer
10. On hover of the card, stop timer -->

### Contact page

Should follow similar as the about me card
Show the image and show the email id, resume download button below it
show github, linkdin, wordpress icons, with links to the respective pages

### Project Details page (updated)

Remove the existing code and add this, remove the earlier code too, add this in same file Projects_Gallery.tsx
Image reference: /plan/project_content.jpg, use rea to get the image and put cards similar manner
each card will have Title, description, button to redirect to the project page (for now no image needed inside it)
The color font, card, button hover all should change based on the background (use same logic as of the about and contact card)
Add below in content in constant file and reuse them

#### Project 1

Title: Workforce Management System
Description: Attendance, payroll and learning on one record, built for shift-based, saas, multi-site operations across India.
Link: https://worknow.warehousenow.in/

### Project 2

Title: Warehouse Listing Platform
Description: A platform for listing and managing warehouses across India. Seo friendly, built with Next.js, Tailwind CSS, and MongoDB.
Link: https://listings.warehousenow.in/

### Project 3

Title: Taekwondo Website
Description: A website for a taekwondo club, built with Next.js, Tailwind CSS, and MongoDB.
Link: https://warriorstaekwondoacademy.vercel.app/

### Project 4

Title, description get from this link https://github.com/Nagaveninayak/Qiskit_project (research and add more details)

Add any other projects you want to add, with title, description, link (no link needed for now)
