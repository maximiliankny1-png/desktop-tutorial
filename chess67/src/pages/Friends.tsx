// v1.8 Friends: add by exact username (no browsing of all players), your invite link, requests, the list with
// online / Playing status, challenge, and the players you blocked. v1.8.2: its own tab, with the challenges received
// and sent.
import { useEffect, useState } from "react";
import { Marked } from "../components/Mark.tsx";
import { ChallengeDialog, Flag, PlayerAvatar, PlayerCard } from "../components/OnlineBits.tsx";
import { PlusBadge } from "../components/Plus.tsx";
import { useAccount } from "../lib/account.ts";
import {
  addFriend,
  cancelChallenge,
  inviteLink,
  loadFriends,
  myBlocks,
  removeFriend,
  requestMessage,
  respondFriend,
  unblockUser,
  useSocial,
  type Friend,
} from "../lib/social.ts";
import { navigate } from "../lib/nav.ts";
import { copyText, toast } from "../lib/toast.ts";
import { t } from "../lib/i18n.ts";
import { ChallengeLists, NeedAccount } from "./Online.tsx";

export default function Friends(props: { fen?: string } = {}) {
  const acc = useAccount();
  const soc = useSocial();
  const [name, setName] = useState("");
  const [card, setCard] = useState<string | null>(null);
  const [ch, setCh] = useState<Friend | null>(null);
  const [blocks, setBlocks] = useState<{ id: string; username: string; avatar: string }[] | null>(null);
  useEffect(() => {
    if (acc.user) void loadFriends();
  }, [acc.user]);
  if (!acc.user) return acc.loading ? <div className="spinner" style={{ margin: 40 }} /> : <NeedAccount what={t("friends")} friends />;
  const me = acc.profile?.username ?? "";
  const friends = soc.friends.filter((f) => f.status === "friend").sort((a, b) => Number(b.online) - Number(a.online) || a.username.localeCompare(b.username));
  const incoming = soc.friends.filter((f) => f.status === "incoming");
  const outgoing = soc.friends.filter((f) => f.status === "outgoing");
  const link = inviteLink(me);
  const share = async () => {
    const text = t("Play chess with me on Chess 67: {link}", { link });
    if (navigator.share) {
      try {
        await navigator.share({ title: "Chess 67", text, url: link });
        return;
      } catch {
        /* cancelled: fall back to copying */
      }
    }
    void copyText(link, t("Invite link copied"));
  };
  const openChallenge = (f: Friend) => {
    const open = soc.challenges.find((c) => !c.incoming && c.to_id === f.id);
    if (open) {
      toast(t("You already challenged {name}.", { name: f.username }));
      return;
    }
    setCh(f);
  };

  return (
    <div className="page friends-page">
      <h1>
        <Marked text={t("Your [friends]")} />
      </h1>
      {props.fen && <p className="live-notice">{t("Pick a friend to challenge from your position.")}</p>}
      <div className="friends-grid">
        <div className="col" style={{ gap: 16 }}>
          <ChallengeLists />
          <form
            className="card col"
            style={{ gap: 10 }}
            onSubmit={async (e) => {
              e.preventDefault();
              const n = name.trim();
              if (!n) return;
              toast(requestMessage(await addFriend(n), n));
              setName("");
            }}
          >
            <h2>{t("Add a friend")}</h2>
            <div className="row" style={{ gap: 8 }}>
              <input className="grow" placeholder={t("Exact username")} autoCapitalize="none" spellCheck={false} maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
              <button className="btn primary" disabled={!name.trim()}>
                {t("Add")}
              </button>
            </div>
          </form>
          <div className="card col" style={{ gap: 10 }}>
            <h2>{t("Invite link")}</h2>
            <span className="muted small">{t("Send this to a friend. It opens Chess 67 and sends you a friend request.")}</span>
            <code className="invite-link">{link}</code>
            <button className="btn primary" onClick={share}>
              {t("Share invite link")}
            </button>
          </div>
          {(incoming.length > 0 || outgoing.length > 0) && (
            <div className="card col" style={{ gap: 8 }}>
              <h2>{t("Requests")}</h2>
              {incoming.map((f) => (
                <div key={f.id} className="friend-row">
                  <PlayerAvatar id={f.avatar} size={36} />
                  <button className="grow name-btn" onClick={() => setCard(f.id)}>
                    <b>{f.username}</b> <span className="muted small">{t("wants to be friends")}</span>
                  </button>
                  <button className="btn primary small" onClick={() => void respondFriend(f.id, true)}>
                    {t("Accept")}
                  </button>
                  <button className="btn small" onClick={() => void respondFriend(f.id, false)}>
                    {t("Decline")}
                  </button>
                </div>
              ))}
              {outgoing.map((f) => (
                <div key={f.id} className="friend-row">
                  <PlayerAvatar id={f.avatar} size={36} />
                  <span className="grow">
                    <b>{f.username}</b> <span className="muted small">{t("request sent")}</span>
                  </span>
                  <button className="btn small" onClick={() => void removeFriend(f.id)}>
                    {t("Cancel")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col" style={{ gap: 16 }}>
          <div className="card col" style={{ gap: 4 }}>
            <h2>{t("{count, plural, one {# friend} other {# friends}}", { count: friends.length })}</h2>
            {!friends.length && <span className="muted">{t("No friends yet. Add someone by username or send your invite link.")}</span>}
            {friends.map((f) => {
              const open = soc.challenges.find((c) => !c.incoming && c.to_id === f.id);
              return (
                <div key={f.id} className="friend-row">
                  <span className="av-wrap">
                    <PlayerAvatar id={f.avatar} size={40} />
                    <span className={`dot ${f.online ? "on" : ""}`} aria-hidden />
                  </span>
                  <button className="grow name-btn col" onClick={() => setCard(f.id)}>
                    <span className="row" style={{ gap: 6 }}>
                      <b>{f.username}</b>
                      <Flag code={f.country} />
                      <PlusBadge id={f.id} />
                      {f.playing && <span className="pill playing">{t("Playing")}</span>}
                    </span>
                    <span className="faint small">{f.online ? t("Online") : t("Offline")}</span>
                  </button>
                  {open ? (
                    <button className="btn small" onClick={() => void cancelChallenge(open.id)}>
                      {t("Cancel challenge")}
                    </button>
                  ) : (
                    <button className="btn primary small" onClick={() => openChallenge(f)}>
                      {t("Challenge")}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="card col" style={{ gap: 8 }}>
            <button className="row btn ghost" style={{ justifyContent: "space-between" }} onClick={() => (blocks ? setBlocks(null) : void myBlocks().then(setBlocks))}>
              <span>{t("Blocked players")}</span>
              <span className="faint">{blocks ? "−" : "+"}</span>
            </button>
            {blocks && !blocks.length && <span className="muted small">{t("You haven't blocked anyone.")}</span>}
            {blocks?.map((b) => (
              <div key={b.id} className="friend-row">
                <PlayerAvatar id={b.avatar} size={32} />
                <span className="grow">{b.username}</span>
                <button
                  className="btn small"
                  onClick={async () => {
                    await unblockUser(b.id);
                    setBlocks(await myBlocks());
                  }}
                >
                  {t("Unblock")}
                </button>
              </div>
            ))}
          </div>
          <button className="btn" onClick={() => navigate("online")}>
            {t("Play a random opponent")}
          </button>
        </div>
      </div>
      {card && <PlayerCard id={card} onClose={() => setCard(null)} />}
      {ch && <ChallengeDialog to={{ id: ch.id, username: ch.username }} fen={props.fen} onClose={() => setCh(null)} />}
    </div>
  );
}
