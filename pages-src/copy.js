// Longer text for the service pages. Run "npm run build" after changing it.
// title + story: the main explanation. uses: where it works best. install: step 3 of the job. faq: questions and answers.
module.exports = {
  cctv: {
    title: 'See what happens, even when you are away',
    story: [
      'A good camera system does two jobs. It makes a thief think twice, and it gives you clear footage if something does happen. Both depend on putting the right camera in the right place.',
      'We start with the spots that matter: gates, doors, driveways, tills, storerooms and dark corners. Then we choose cameras to suit each one. A wide view covers a yard. A tighter view captures a face or a number plate at the gate.',
      'Footage is saved on a recorder at your property, and you can watch live or look back from your phone. With a backup battery or inverter, the system keeps recording when the power goes out.',
    ],
    uses: [['Homes', 'Watch the gate, the yard and the front door. Check on children, workers and deliveries while you are at work.'], ['Shops and offices', 'Cover tills, stock and entrances. Settle disputes quickly by looking at what really happened.'], ['Farms and sites', 'Keep an eye on equipment, fuel, boreholes and storerooms that are far from the main house.']],
    install: 'We mount the cameras, run the cables neatly, set up the recorder and connect it to your phone.',
    faq: [['Will the cameras work during power cuts?', 'Yes, if the system has backup power. We can add a battery or connect it to your inverter or solar system.'], ['Can I watch from my phone?', 'Yes. You need internet at the property and on your phone. The cameras keep recording even when the internet is down.'], ['How long is footage kept?', 'It depends on the number of cameras, the picture quality and the size of the hard drive. Tell us how many days you need and we will size it for that.'], ['Can cameras see at night?', 'Yes. Infrared cameras record in the dark in black and white. Some models use a light to record in colour.'], ['Can you add to cameras I already have?', 'Often, yes. We check your recorder and cabling first and tell you what can stay.']],
  },
  electric_fence: {
    title: 'Stop trouble at the boundary',
    story: [
      'Most security only reacts once someone is already inside. An electric fence works earlier. It stops people at the wall, and it sounds the alarm if they try to get through.',
      'The fence sends a short, high-voltage pulse along the wires about once a second. The shock is painful, but the pulse is brief and low in energy, so a properly installed fence is made to deter people and not to injure them.',
      'It can go on top of an existing wall or stand on its own around a yard, farm or warehouse. If a wire is cut, or pressed against another wire, the energiser picks it up and sets off the siren.',
    ],
    uses: [['Homes', 'Add wires above your boundary wall or durawall, so climbing over is no longer easy.'], ['Business premises', 'Protect warehouses, yards and shops after hours. Long boundaries can be split into zones, so you know where to look.'], ['Farms', 'Protect homesteads, sheds and equipment, or keep livestock in and animals out of your crops.']],
    install: 'We fit the brackets, wires, energiser, earth spikes, siren and warning signs, then test the voltage along the whole fence.',
    faq: [['Is it safe for children and pets?', 'The shock hurts but is designed not to cause lasting harm. On walls, the wires sit high up, out of normal reach. Warning signs are fitted so everyone knows it is live. Anyone with a pacemaker should keep away from it.'], ['Does it work when the power is out?', 'Yes. The energiser has a battery that takes over. For long power cuts we can fit a bigger battery or solar charging.'], ['Does it use a lot of electricity?', 'No. An energiser uses very little power, usually less than an ordinary light bulb.'], ['What maintenance does it need?', 'Keep plants and branches off the wires, and have the voltage, battery and connections checked regularly.'], ['Can it connect to my alarm?', 'Yes. It can trigger your alarm or siren, and with the right unit it can send an alert to your phone.']],
  },
  gate_automation: {
    title: 'Stay in the car until the gate is closed',
    story: [
      'Getting out to open the gate is when many people are most exposed, especially at night. With an automatic gate you press a button, drive in and watch it close behind you.',
      'We automate both sliding and swing gates. The right motor depends on how heavy the gate is, how long it is and how many times a day it opens. A motor that is too small wears out early, so we check the gate first.',
      'You can open it with a remote, your phone, a keypad or an access card. Safety beams stop the gate from closing on a car, a child or a pet.',
    ],
    uses: [['Homes', 'Drive straight in, whatever the weather or the time. Give each family member a remote.'], ['Complexes and flats', 'Residents use remotes or cards, and visitors call from an intercom at the gate.'], ['Businesses', 'Control deliveries and staff vehicles without keeping someone at the gate all day.']],
    install: 'We check that the gate runs smoothly, fit the motor, rack or arms, add safety beams and program your remotes.',
    faq: [['What happens when there is no power?', 'The motor has a battery for power cuts. How many times it opens depends on the battery and the gate. You can also release the motor with a key and open the gate by hand.'], ['Can you automate my existing gate?', 'Usually, yes. It needs to be strong, straight and easy to move by hand. If it needs repairs first, we will tell you.'], ['Sliding or swing, which is better?', 'Sliding gates suit short or sloping driveways and are harder to force open. Swing gates need clear space to open into.'], ['What if I lose a remote?', 'We can remove it from the system so it no longer works, and program a new one.'], ['Can someone lift the gate off its track?', 'We can fit anti-theft brackets and a cover over the motor to make that much harder.']],
  },
  access_control: {
    title: 'Keys get copied. Fingerprints do not get lost.',
    story: [
      'Once a key leaves your hand, you never really know who has a copy. Access control fixes that. Each person gets their own card, code or fingerprint, and you decide which doors it opens.',
      'When someone leaves the company, you remove them in seconds, with no need to change the locks. You can also limit doors to certain hours, so the storeroom stays closed at night and on weekends.',
      'The system can keep a record of who opened which door and when. Many businesses use the same record to track staff attendance.',
    ],
    uses: [['Offices', 'Give staff entry to the areas they need, and keep server rooms, records and cash offices private.'], ['Schools, clinics and churches', 'Keep public areas open and protect medicine, equipment and offices.'], ['Homes and flats', 'Open the door or gate with a code or card, and give visitors a code you can cancel later.']],
    install: 'We fit the readers, locks, exit buttons and power backup, then add your people and test every door.',
    faq: [['What happens in a power cut?', 'A backup battery keeps the doors working. We also plan how each door behaves if power runs out completely, so people can always get out.'], ['Card, code or fingerprint?', 'Cards are quick and easy to replace. Codes cost the least but can be shared. Fingerprints cannot be lent to a friend. You can also combine them.'], ['Can it start with one door?', 'Yes. Start with your most important door and add more later.'], ['Does it work with dirty or worn fingers?', 'Some hands are difficult for a fingerprint reader. In those cases we use cards, codes or face recognition.'], ['Can I see who came in and when?', 'Yes, on systems that keep a log. You can view the times on the device, a computer or an app, depending on the model.']],
  },
  vehicle_tracking: {
    title: 'Know where it is, where it went and who drove it hard',
    story: [
      'A vehicle is one of the most expensive things you own, and it spends its life out of your sight. A hidden tracker shows you where it is on a map, on your phone or computer.',
      'For a business, tracking often shows where money is leaking. You can see private trips, long stops, speeding and engines left running, and you can plan shorter routes.',
      'If a vehicle is stolen, you can give the police its position while it is still moving. You can also draw a boundary around an area and get an alert when the vehicle leaves it.',
    ],
    uses: [['Private cars', 'Find your car quickly if it is stolen, and see that family members arrived safely.'], ['Delivery and company fleets', 'Follow every vehicle on one screen. Check trips, stops and speed.'], ['Trucks, buses and tractors', 'Track long routes and expensive machines, and compare the distance travelled with the fuel used.']],
    install: 'We hide the tracker in the vehicle, wire it safely, set up your login and show you the vehicle live on the map.',
    faq: [['Will it drain my car battery?', 'A tracker uses very little power. A healthy battery is not a problem in normal use. Tell us if the vehicle stands for weeks at a time.'], ['What if there is no network signal?', 'GPS still finds the position, but the tracker needs mobile network to send it. Many units save the trip and send it when the signal returns.'], ['Are there monthly costs?', 'The tracker uses a SIM card with data, and some platforms charge a fee. We will explain the running costs in your quote.'], ['Can I switch the engine off remotely?', 'On many vehicles, yes, with an extra relay. It should only be used when it is safe to do so, never at speed.'], ['Can a thief find it?', 'We fit it out of sight. Some units also send an alert if their power is cut.']],
  },
  video_audio_intercom: {
    title: 'Know who it is before you open',
    story: [
      'Opening the gate to check who is there is a risk you do not need to take. With an intercom, you see and speak to the person first and decide from inside.',
      'A video intercom has a camera and a button at the gate, and a screen in the house or office. Some models ring your phone as well, so you can answer the gate when nobody is home.',
      'It can also open the gate or door. Press the button on the screen or in the app and your visitor comes in, without you walking outside.',
    ],
    uses: [['Homes', 'Speak to visitors, sellers and delivery drivers from the kitchen or the couch.'], ['Flats and complexes', 'One panel at the entrance calls the right unit. Each resident opens for their own visitors.'], ['Offices and clinics', 'Keep the door locked and let people in from reception.']],
    install: 'We mount the gate station and the screens, run the cable, connect your gate or lock and test the sound and picture.',
    faq: [['Audio or video, which should I choose?', 'Audio costs less and is fine for a quiet, trusted area. Video lets you see who is really there, so we recommend it for most homes.'], ['Can I answer when I am not at home?', 'Yes, with a smart model. It needs internet at the property and on your phone.'], ['Does it work at night?', 'Yes. Video models have night vision or a small light, so you can see the visitor in the dark.'], ['Can it open my existing gate?', 'Usually, yes. Most gate motors and electric locks can be connected to an intercom.'], ['Can I have more than one screen?', 'Yes. Many systems allow extra screens or handsets in other rooms.']],
  },
  starlink: {
    title: 'Fast internet where cables do not reach',
    story: [
      'Starlink gets its signal from satellites and not from a cable or a nearby tower. That makes it a strong choice for farms, lodges, schools, mines and homes where other internet is slow or not available.',
      'The dish needs a clear view of the sky. Trees, roofs and walls cause short drops that ruin calls and videos, so the mounting position matters more than anything else. We check for obstructions before we fix it in place.',
      'Then we make sure the signal reaches the rooms where you use it. Thick walls and large yards often need extra Wi-Fi points or a cable to another building.',
    ],
    uses: [['Homes', 'Stream, work, study and make video calls with the whole family online.'], ['Farms, lodges and mines', 'Bring internet to remote places, and use it for cameras, payments and guests.'], ['Offices and schools', 'Connect many people at once, with separate Wi-Fi for staff and visitors.']],
    install: 'We mount the dish firmly, seal the cable entry, set up the router and Wi-Fi, and test the speed around your property.',
    faq: [['Can you install a kit I already bought?', 'Yes. Bring us in for the mounting, cabling and Wi-Fi setup.'], ['Does it work during power cuts?', 'It needs power, so it runs as long as your inverter, battery or solar system does. We can advise on the right size.'], ['Does rain affect it?', 'Very heavy rain can slow it down or interrupt it for a short time. It normally comes back by itself.'], ['Who do I pay for the internet?', 'The monthly subscription is paid to Starlink. Our quote covers the installation.'], ['Can it cover more than one building?', 'Yes. We can link a cottage, office or shop with a cable or a wireless bridge, as long as it is within range.']],
  },
  mantrap: {
    title: 'Two doors, one person at a time',
    story: [
      'A locked door is only as good as the person holding it open. A mantrap solves this with two doors and a small space between them. The second door opens only after the first one has closed.',
      'The person inside must prove who they are with a card, code or fingerprint before they can go further. Nobody can slip in behind them.',
      'It works best together with cameras and access control, so you have a picture and a record of every entry.',
    ],
    uses: [['Banks and cash offices', 'Control who reaches the areas where money is handled.'], ['Server rooms', 'Protect equipment and data from people who should not be there.'], ['Jewellers and high-value stores', 'Slow down a robbery and make a quick escape difficult.']],
    install: 'We fit and link the doors, locks, readers and cameras, set up emergency release and test every situation.',
    faq: [['What happens in an emergency?', 'The doors need an emergency release, and they can be linked to your fire alarm, so people can always get out.'], ['Does it work in a power cut?', 'Yes, with backup power. We plan how the doors behave if that runs out too.'], ['How much space does it need?', 'Enough for one person to stand comfortably between two doors. Wheelchair access needs more. We measure before we quote.'], ['Can it use our existing cards?', 'Often, yes. We check your current access system first.']],
  },
};
