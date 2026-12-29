// An internal identifier for Supabase Auth. Never confirm a player's real address here.
function loginNick(value){
 const nick=typeof value==='string'?value.trim().normalize('NFKC'):'';
 if(!/^[a-z0-9ąćęłńóśźż][a-z0-9ąćęłńóśźż_.-]{2,23}$/iu.test(nick))
  throw Error('Nick powinien mieć 3–24 znaki. Zacznij literą lub cyfrą. Możesz też użyć kropki, _ i -.');
 return nick;
}
async function nickDigest(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function nickAddress(value){
 return await nickDigest(loginNick(value).toLowerCase())+'@nick.riandetta.invalid';
}
