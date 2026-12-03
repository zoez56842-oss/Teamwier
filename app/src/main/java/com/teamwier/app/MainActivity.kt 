package com.teamwier.app

import android.app.Activity
import android.app.AlertDialog
import android.os.Bundle
import android.text.InputType
import android.view.View
import android.widget.*
import okhttp3.*
import org.json.JSONObject

class MainActivity : Activity() {

    // TROQUE pelo endereço do seu servidor (ex: ws://192.168.0.10:8080)
    private val SERVER = "ws://SEU_SERVIDOR:8080"

    private val client = OkHttpClient()
    private var ws: WebSocket? = null
    private var meuId = ""
    private var parceiro = ""
    private var chatLiberado = false

    private lateinit var tvId: TextView
    private lateinit var tvStatus: TextView
    private lateinit var etAlvo: EditText
    private lateinit var btnConectar: Button
    private lateinit var btnCancelar: Button
    private lateinit var tvChat: TextView
    private lateinit var etMsg: EditText
    private lateinit var boxChat: LinearLayout

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        montarTela()
        conectarServidor()
    }

    private fun montarTela() {
        val raiz = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 40, 40, 40)
        }
        tvId = TextView(this).apply { textSize = 22f; text = "Conectando..." }
        tvStatus = TextView(this)
        etAlvo = EditText(this).apply {
            hint = "ID do outro aparelho"
            inputType = InputType.TYPE_CLASS_NUMBER
        }
        btnConectar = Button(this).apply {
            text = "Conectar"
            setOnClickListener { pedirConexao() }
        }
        btnCancelar = Button(this).apply {
            text = "Cancelar"
            visibility = View.GONE
            setOnClickListener { encerrar(true) }
        }
        tvChat = TextView(this)
        val scroll = ScrollView(this).apply { addView(tvChat) }
        etMsg = EditText(this).apply { hint = "Mensagem" }
        val btnEnviar = Button(this).apply {
            text = "Enviar"
            setOnClickListener { enviarChat() }
        }
        boxChat = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            addView(scroll, LinearLayout.LayoutParams(-1, 600))
            addView(etMsg)
            addView(btnEnviar)
        }
        raiz.addView(tvId)
        raiz.addView(etAlvo)
        raiz.addView(btnConectar)
        raiz.addView(btnCancelar)
        raiz.addView(tvStatus)
        raiz.addView(boxChat)
        setContentView(raiz)
    }

    private fun conectarServidor() {
        val req = Request.Builder().url(SERVER).build()
        ws = client.newWebSocket(req, object : WebSocketListener() {
            override fun onMessage(webSocket: WebSocket, text: String) {
                runOnUiThread { receber(JSONObject(text)) }
            }
            override fun onFailure(webSocket: WebSocket, t: Throwable, r: Response?) {
                runOnUiThread { tvId.text = "Sem conexão com o servidor" }
            }
        })
    }

    private fun enviar(tipo: String, para: String, extra: JSONObject.() -> Unit = {}) {
        val o = JSONObject().put("type", tipo).put("to", para)
        o.extra()
        ws?.send(o.toString())
    }

    private fun receber(m: JSONObject) {
        when (m.optString("type")) {
            "id" -> {
                meuId = m.getString("id")
                tvId.text = "Seu ID: $meuId"
            }
            "erro" -> { status(m.optString("msg")); resetar() }
            "connect_request" -> aviso(m.getString("from"))
            "connect_response" -> {
                if (m.optBoolean("accept")) {
                    chatLiberado = m.optBoolean("chat")
                    iniciarSessao()
                } else {
                    status("Conexão recusada")
                    resetar()
                }
            }
            "chat" -> if (chatLiberado) {
                tvChat.append("${m.optString("from")}: ${m.optString("text")}\n")
            }
            "cancel" -> { status("Sessão encerrada"); resetar() }
        }
    }

    private fun pedirConexao() {
        val alvo = etAlvo.text.toString().trim()
        if (alvo.isEmpty()) return
        parceiro = alvo
        enviar("connect_request", alvo)
        btnConectar.visibility = View.GONE
        btnCancelar.visibility = View.VISIBLE
        status("Aguardando resposta...")
    }

    private fun aviso(de: String) {
        AlertDialog.Builder(this)
            .setTitle("Conexão recebida")
            .setMessage("$de quer se conectar. Permitir conversa por chat?")
            .setPositiveButton("Aceitar com chat") { _, _ -> responder(de, true, true) }
            .setNeutralButton("Aceitar sem chat") { _, _ -> responder(de, true, false) }
            .setNegativeButton("Recusar") { _, _ -> responder(de, false, false) }
            .setCancelable(false)
            .show()
    }

    private fun responder(de: String, ok: Boolean, chat: Boolean) {
        enviar("connect_response", de) { put("accept", ok); put("chat", chat) }
        if (ok) {
            parceiro = de
            chatLiberado = chat
            iniciarSessao()
        }
    }

    private fun iniciarSessao() {
        btnConectar.visibility = View.GONE
        btnCancelar.text = "Encerrar"
        btnCancelar.visibility = View.VISIBLE
        boxChat.visibility = if (chatLiberado) View.VISIBLE else View.GONE
        status("Conectado com $parceiro" + if (chatLiberado) "" else " (sem chat)")
    }

    private fun enviarChat() {
        val t = etMsg.text.toString().trim()
        if (t.isEmpty() || parceiro.isEmpty()) return
        enviar("chat", parceiro) { put("text", t) }
        tvChat.append("Eu: $t\n")
        etMsg.setText("")
    }

    private fun encerrar(avisar: Boolean) {
        if (avisar && parceiro.isNotEmpty()) enviar("cancel", parceiro)
        status("Cancelado")
        resetar()
    }

    private fun resetar() {
        parceiro = ""
        chatLiberado = false
        btnConectar.visibility = View.VISIBLE
        btnCancelar.visibility = View.GONE
        btnCancelar.text = "Cancelar"
        boxChat.visibility = View.GONE
        tvChat.text = ""
    }

    private fun status(s: String) { tvStatus.text = s }

    override fun onDestroy() {
        ws?.close(1000, null)
        super.onDestroy()
    }
}
